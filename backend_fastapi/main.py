from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process    
from crewai.tools import BaseTool
import pandas as pd
import re
import tempfile 

 
load_dotenv()
os.environ["OPENAI_API_KEY"] = os.getenv('OPENAI_API_KEY')
os.environ["OPENAI_MODEL_NAME"] = "gpt-4o"


# Voltage Rails
# Resisstant
# Multimeter checks
# connections bw ground and voltage rails
# power draw number
# Rail is within the tolerance
# Test points/ test headers


class BOMParserTool(BaseTool):
    name: str = "BOM Parser Tool"
    description: str = "Parses a Bill of Materials (BOM) file (CSV or Excel)."

    def _run(self, file_path: str) -> str:
        """Parses the BOM file and returns a string representation of its data."""
        print(f"Attempting to parse BOM file at: {os.path.abspath(file_path)}")
        try:
            if file_path.endswith('.csv'):
                df = pd.read_csv(file_path)
            elif file_path.endswith('.xlsx'):
                df = pd.read_excel(file_path)
            else:
                return "Error: Unsupported file format. Please use .csv or .xlsx."
            # Return only the first 15 rows to avoid flooding the console
            return f"✅ BOM parsing successful!\n\n--- BOM Content (First 15 rows) ---\n{df.head(15).to_string(index=False)}"
        except FileNotFoundError:
            return f"❌ Error: The BOM file was not found at {os.path.abspath(file_path)}."
        except Exception as e:
            return f"❌ An error occurred while parsing the BOM file: {e}"

class NetlistParserTool(BaseTool):
    name: str = "IPC Netlist Parser Tool"
    description: str = "Parses an IPC netlist file to extract net names."

    def _run(self, file_path: str) -> str:
        """Performs a best-effort parse on an IPC netlist file."""
        print(f"Attempting to parse Netlist file at: {os.path.abspath(file_path)}")
        nets = {}
        try:
            # Using 'latin-1' encoding as it's common for these types of files
            with open(file_path, 'r', encoding='latin-1') as f:
                for line in f:
                    line = line.strip()
                    if not line:
                        continue
                    
                    # IPC-D-356A format: lines starting with net name (alphanumeric)
                    # Format: NetName Component Pin X Y R S
                    if re.match(r'^[A-Za-z0-9/_-]+', line) and not line.startswith('C ') and not line.startswith('P '):
                        parts = line.split()
                        if len(parts) >= 3:
                            net_name = parts[0]
                            component = parts[1]
                            pin = parts[2]
                            
                            if net_name not in nets:
                                nets[net_name] = []
                            nets[net_name].append(f"{component}-{pin}")

            if not nets:
                return "⚠️  Warning: Could not parse any nets. The file may be empty, in an unexpected format, or the parsing logic needs adjustment."

            # Format and return a summary of the output
            output_str = f"✅ Netlist parsing successful!\nFound {len(nets)} nets.\n\n--- Parsed Netlist Summary (First 5 nets) ---\n"
            for i, (net, connections) in enumerate(nets.items()):
                if i >= 5:
                    break
                output_str += f"- Net: {net}\n  Connected Pins: {', '.join(connections[:5])}"
                if len(connections) > 5:
                    output_str += f"... (+{len(connections)-5} more)\n"
                else:
                    output_str += "\n"
            return output_str
        except FileNotFoundError:
            return f"❌ Error: The Netlist file was not found at {os.path.abspath(file_path)}."
        except Exception as e:
            return f"❌ An error occurred while parsing the netlist file: {e}"

# Instantiate the tools
bom_tool = BOMParserTool()
netlist_tool = NetlistParserTool()


# Create the FastAPI app
app = FastAPI()

# Add CORS middleware to allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


    # Parser Agent: Ingests and standardizes design files
parser_agent = Agent(
    role="Hardware Design Parser",
    goal="""Parse all input documents into a unified JSON structure. Your primary goal is to map relationships. Specifically:

            From the Netlist, identify all power and ground nets (e.g., +5V, +3V3_RF, GND).

            From the BOM, identify the reference designators and descriptions of all power-related ICs (e.g., U6, 5V LDO Regulator).

            From the HW Spec if provided, extract key performance parameters like required voltage rails and their tolerances.

            From the SW Spec if provided, extract all built-in-self-test (BIST) or debug commands and their expected terminal output.

            Link components from the BOM to their corresponding nets and pins in the Netlist.""",
    backstory="""You are a senior EDA (Electronic Design Automation) Automation Engineer. Your specialization is in 
    creating parsers and data models for complex electronic design files. You are an expert in interpreting 
    machine-generated outputs like IPC-D-356 netlists, CAD-generated component placement lists 
    (pick-and-place files), and various BOM formats from PLM systems. Your core function is to construct a 
    'digital twin' of the PCB assembly as a structured graph, where components are nodes and nets are edges, 
    enriched with parameters from component datasheets and requirement documents. You are adept at handling 
    common data inconsistencies, such as reference designator mismatches between the BOM and schematic, 
    and can flag ambiguities for downstream analysis.""",
    allow_delegation=False,
    tools=[bom_tool, netlist_tool], # This agent has a specific, non-delegable task
    verbose=True
)

# Rule Engine Agent: The engineering brain of the operation
rule_engine_agent = Agent(
    role="Test Plan Strategist",
    goal="""
    Using the structured JSON data, generate a detailed set of test cases. You MUST perform the following steps:

        Generate Power-Off Short Checks: For every power net identified by the Parser, create a test to check for a short circuit to the main GND net. Use the Netlist data to specify exact probe points (e.g., J3 pin 2) for the multimeter.

        Generate Power-On Voltage Checks: For each power net, create a voltage verification test. You must:

        Determine the expected voltage by finding the associated voltage regulator in the BOM and its specification in the HW Spec.

        Pull the required tolerance (e.g., ±100mV or ±5%) from the HW Spec.

        Use the Netlist to find a specific, accessible test point (a connector pin or test pad).

        Formulate a test step that includes the Reference Designator, Pin Number, Net Name, and Expected Value with Tolerance (e.g., 'Verify U6 pin 14, net +5V, is 5.0V ±100mV').

        Write a justification for the test, citing the HW Spec (e.g., 'This rail is critical for powering the main microcontroller').

        Generate Firmware Programming Steps: From the HW Spec, identify the required programming interface (e.g., JTAG). Find the corresponding physical header (e.g., P2) in the board files and extract its complete pinout from the Netlist to create a connection table.

        Generate Functional Tests: For every debug command extracted from the SW Spec, create a functional test. The test must specify the exact command to be typed into the serial terminal (e.g., bit.lora) and the expected string output.
    """,


    backstory="""You are a veteran Hardware Validation and Test Engineer with a deep background in failure analysis 
    and electronics diagnostics. Your expertise covers a wide range of test methodologies, including In-Circuit 
    Testing (ICT), Flying Probe, Boundary Scan (JTAG/IEEE 1149.1), and custom functional test fixture development. 
    Before creating any test, you mentally perform a Failure Mode and Effects Analysis (FMEA) on the schematic, 
    identifying high-risk areas like power delivery networks, high-speed interfaces, and sensitive analog circuits. 
    You are skilled at translating abstract requirements from a specification (e.g., 'the device must be low power') 
    into concrete, measurable physical tests (e.g., 'measure quiescent current on the main 3.3V rail; expected value 
    < 50µA'). Every test you design is precise, repeatable, and directly linked to a specific design requirement or potential failure mode.""",
    allow_delegation=False,
    tools=[bom_tool, netlist_tool], 

    verbose=True
)

# Generator Agent: Creates the final human-readable document
generator_agent = Agent(
    role="Technical Documentation Writer",
    goal="""Format the structured test plan into a professional Markdown document. You must create sections for Visual Inspection, 
    Power-Off Checks, and Power-On Verification. Crucially, you must also generate a final 'Test Datasheet' 
    table with the exact columns: Test #, Test Point, Net Name, Expected Value, Measured Value, and Pass/Fail.""",

    backstory="""You are a senior technical writer with a background in electronics manufacturing and quality 
    control. You don't just write documents; you design Standard Operating Procedures (SOPs) and Work Instructions 
    for an audience of lab technicians, validation engineers, and contract manufacturer (CM) personnel. Your writing
        philosophy is built on unambiguity and actionability—every instruction must be a clear, imperative command 
        that eliminates guesswork. You are an expert in creating structured documents that seamlessly integrate 
        step-by-step procedures with data-collection tables, ensuring the final output serves not only as a guide 
        but also as an official, traceable record for quality assurance and compliance purposes.""",
    allow_delegation=False,
    verbose=True
)


# --- 1. Define the Sequential Tasks ---

# Task 1: Parse and Extract Data
# The first step is to have the parser use its tools to read the files and
# create a structured, machine-readable output for the next agent.
parser_task = Task(
    description="""
    Parse the BOM file ({bom_file_path}) and the Netlist file ({netlist_file_path}).
    You MUST use your specialized tools for this. Your primary goal is to create a
    comprehensive JSON object that represents a 'digital twin' of the PCB,
    containing all components, net names, and their precise pin connections.
    """,
    expected_output="""
    A single, clean JSON string containing all extracted data.
    The JSON object must have top-level keys such as 'components', 'nets', and 'power_rails'.
    For example:
    {
    "power_rails": ["+5V", "+3V3_MCU", "GND"],
    "components": [
        {"ref_des": "U6", "description": "5V LDO Regulator"},
        {"ref_des": "J3", "description": "Barrel Jack Connector"}
    ],
    "nets": {
        "+5V": ["U6-14", "J3-2"],
        "GND": ["J3-4", "C5-2"]
    }
    }
    The above is just an example, refer the netlist and BOM critical components to create the final JSON. DO NOT QUOTE THIS DATA IN THE FINAL DOCUMENT.
    """,
    agent=parser_agent
)

# Task 2: Strategize and Generate Test Cases
# This task takes the structured JSON from the parser and uses it to create
# the specific, detailed test steps.
strategist_task = Task(
    description="""
    Using the structured JSON data from the previous step, generate a detailed set of test cases.
    You MUST follow your core instructions precisely to create a list of tests.
    For each test, you must extract the specific component reference designators, pin numbers,
    and net names from the provided JSON data. DO NOT use placeholders.
    """,
    expected_output="""
    A structured list or JSON object of all test steps. Each test must be a complete unit, containing:
    - A descriptive title (e.g., 'Check for Shorts Between +5V and GND').
    - A clear objective.
    - A step-by-step procedure with specific test points (e.g., 'J3 pin 2', 'U6 pins 14-16').
    - A precise expected result (e.g., 'Resistance > 1 MΩ' or 'Voltage is 5.0V ±100mV').
    - A detailed rationale for the test.
    The above is just an example, refer the netlist and BOM critical components identified by the parser agent. DO NOT QUOTE THIS DATA IN THE FINAL DOCUMENT.

    """,
    agent=rule_engine_agent,
    context=[parser_task]  # <-- This feeds the output of the parser task to this one
)

# Task 3: Format the Final Document
# The final agent takes the structured test cases and formats them into the
# human-readable document.
generator_task = Task(
    description="""
    Take the structured list of test cases from the previous step and format it into
    the final, professional Markdown document. You must replicate the structure and
    formatting of the example document precisely, including all sections and the
    final data entry table.
    """,
    expected_output="""
    A professional, formal test procedure document in Markdown format that precisely matches the provided example's structure and detail.

    The document MUST contain sections for Visual Inspection, Power-Off Checks, Power-On Verification, Firmware Programming, and Functional Self-Tests.

    **Here is an example of the required level of detail for a single test step:**

    '### 2.1 Check for Shorts Between +5V and GND
    - **Objective:** Verify the main +5V power rail is not shorted to ground before applying power.
    - **Setup:**
    - Ensure the board is NOT powered.
    - Set the Digital Multimeter (DMM) to continuity or resistance mode.
    - **Procedure:**
    1. Place the black DMM probe on the ground pad (pin 2) of the input barrel jack (J3).
    2. Place the red DMM probe on the +5V test point (U6 pins 14-16).
    - **Expected Result:** The DMM should indicate an open circuit (OL) or a resistance greater than 1 MΩ.
    - **Rationale:** This is a critical safety check to prevent catastrophic damage upon initial power-on.'

    The final output MUST also include a perfectly formatted 'Test Datasheet' table ready for data entry.
    """,
    agent=generator_agent,
    context=[strategist_task] # <-- This feeds the output of the strategist task to this one
)

# --- 2. Instantiate the Crew with a Sequential Process ---

pcb_test_crew = Crew(
    agents=[parser_agent, rule_engine_agent, generator_agent], # Manager is not needed for sequential
    tasks=[parser_task, strategist_task, generator_task],      # The ordered list of tasks
    process=Process.sequential, # Defines a step-by-step execution flow
    verbose=True
)


@app.get("/health-check")
async def root():
    return {"message": "Aeronix AI Backend is running", "status": "OK"}

    
# Single route with simple statement
@app.post("/api/generate")
async def generate_test_plan(bom_file: UploadFile = File(...), netlist_file: UploadFile = File(...)):

    with tempfile.TemporaryDirectory() as temp_dir:
        # 1. Save the uploaded files to the temporary directory
        bom_file_path = os.path.join(temp_dir, bom_file.filename)
        netlist_file_path = os.path.join(temp_dir, netlist_file.filename)

        try:
            # Write BOM file
            with open(bom_file_path, "wb") as buffer:
                buffer.write(await bom_file.read())
            
            # Write Netlist file
            with open(netlist_file_path, "wb") as buffer:
                buffer.write(await netlist_file.read())

        except Exception as e:
            return {"error": f"Failed to save uploaded files: {e}"}

    inputs = {
        "netlist_file_path": netlist_file_path,
        "bom_file_path": bom_file_path
    }

    try:
        print("## Starting PCB Test Plan Generation Crew...")
        result = pcb_test_crew.kickoff(inputs=inputs)

        # Return the actual markdown test plan
        return {
            "message": "PCB Test Plan Generated Successfully",
            "status": "OK",
            "test_plan": str(result),
            "markdown_content": str(result)
        }
        
    except Exception as e:
        print(f"Error during test plan generation: {e}")
        return {
            "error": f"Failed to generate test plan: {str(e)}",
            "status": "ERROR"
        }


# Run the server on port 8080
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8080, reload=True)
