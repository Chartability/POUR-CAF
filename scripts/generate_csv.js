const fs = require("fs");
const path = require("path");
const { json2csv } = require("json-2-csv");

// Input and output file paths
const inputFilePath = path.join(__dirname, "../includes/chartability.JSON");
const outputFilePath = path.join(__dirname, "../chartability.csv");

// CSV Injection Sanitizer
function sanitizeForCSV(value) {
  if (typeof value === "string" && /^[=+\-@]/.test(value)) {
    return "'" + value;
  }
  return value;
}

// Read the JSON file
fs.readFile(inputFilePath, "utf8", async (err, data) => {
  if (err) {
    console.error("Error reading JSON file:", err);
    return;
  }

  try {
    // Parse JSON data
    const jsonData = JSON.parse(data);

    // Add new columns with empty values to each object and sanitize all fields
    const updatedData = jsonData.map((item) => {
      // Sanitize all existing fields
      const sanitizedItem = {};
      for (const key in item) {
        sanitizedItem[key] = sanitizeForCSV(item[key]);
      }
      // Add new columns (already empty, so no need to sanitize)
      sanitizedItem["Test performed"] = "";
      sanitizedItem["Test failed"] = "";
      sanitizedItem["Audit notes"] = "";
      sanitizedItem["Related files"] = "";
      return sanitizedItem;
    });

    // CSV options to handle quotes and escaping
    const options = {
      quote: '"', // Use double quotes for fields
      escape: '"', // Escape double quotes with another double quote
      keys: [
        "Test Name",
        "Principle",
        "Critical",
        "Description",
        "Good Examples",
        "Tools or Testing Method",
        "Knowledge Type",
        "Resources",
        "Limitations and Caveats",
        "POUR Coding",
        "Additional Category Coding",
        "Test performed",
        "Test failed",
        "Audit notes",
        "Related files",
      ],
    };

    // Convert JSON to CSV with options
    const csv = await json2csv(updatedData, options);

    // Write CSV to file with BOM for Excel compatibility
    const BOM = "\uFEFF";
    fs.writeFile(outputFilePath, BOM + csv, "utf8", (err) => {
      if (err) {
        console.error("Error writing CSV file:", err);
        return;
      }
      console.log("Chartability CSV file was saved!");
    });
  } catch (error) {
    console.error("Error processing JSON to CSV:", error);
  }
});
