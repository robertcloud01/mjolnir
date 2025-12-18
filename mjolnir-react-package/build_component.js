const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, '..', 'mjolnir_clean.svg');
const templatePath = path.join(__dirname, 'MjolnirSVG.template.tsx');
const outputPath = path.join(__dirname, 'MjolnirSVG.tsx');

try {
    // 1. Read the SVG file
    const svgContent = fs.readFileSync(svgPath, 'utf8');

    // 2. Extract the 'd' attribute using regex
    // Looks for d="...stuff..."
    const dMatch = svgContent.match(/d="([^"]+)"/);

    if (!dMatch || !dMatch[1]) {
        console.error("Could not find 'd' attribute in SVG file");
        process.exit(1);
    }

    const pathData = dMatch[1];
    console.log(`Extracted path data (${pathData.length} chars)`);

    // 3. Read the template
    let templateContent = fs.readFileSync(templatePath, 'utf8');

    // 4. Replace placeholder
    const finalContent = templateContent.replace('__PATH_PLACEHOLDER__', pathData);

    // 5. Write the final component
    fs.writeFileSync(outputPath, finalContent);
    console.log(`Successfully created ${outputPath}`);

} catch (err) {
    console.error("Error building component:", err);
    process.exit(1);
}
