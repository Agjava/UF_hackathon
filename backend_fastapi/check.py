import pandas as pd
import re
import os
import crewai
from crewai.tools import BaseTool

# --- Tool Definitions ---
# We copy the exact class definitions from your main script to ensure we are testing
# the same code that your agents will use.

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

# --- Main Execution Block ---
if __name__ == "__main__":
    print("🚀 Starting check.py script...")
    # --- IMPORTANT ---
    # Adjust these file paths to be correct relative to where you run this script.
    # These are the same paths from your FastAPI app.
    netlist_file_path = '../files/Assembly Testpoint Report for Car-PCB1.ipc'
    bom_file_path = '../files/UNO-TH_Rev3e.xlsx'
    
    print(f"📁 Netlist file path: {netlist_file_path}")
    print(f"📁 BOM file path: {bom_file_path}")
    print(f"📁 Current working directory: {os.getcwd()}")
    print(f"📁 Absolute netlist path: {os.path.abspath(netlist_file_path)}")
    print(f"📁 Absolute BOM path: {os.path.abspath(bom_file_path)}")

    # --- Instantiate Tools ---
    bom_tool = BOMParserTool()
    netlist_tool = NetlistParserTool()

    print("--- 🛠️  Testing Parser Tools 🛠️  ---\n")

    # --- Test 1: BOM Parser ---
    print("--- [1/2] Testing BOM Parser Tool ---")
    bom_result = bom_tool._run(file_path=bom_file_path)
    print(bom_result)
    print("\n" + "="*50 + "\n")

    # --- Test 2: Netlist Parser ---
    print("--- [2/2] Testing Netlist Parser Tool ---")
    netlist_result = netlist_tool._run(file_path=netlist_file_path)
    print(netlist_result)
    print("\n--- ✅ Testing Complete ✅ ---\n")