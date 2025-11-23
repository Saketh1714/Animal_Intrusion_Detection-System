const fs = require('fs');
const path = require('path');

function removeTypeAnnotations(content) {
    // Remove type annotations
    content = content.replace(/: React\.[^,}\s]+/g, '');
    content = content.replace(/: [^,}\s]+/g, '');
    content = content.replace(/<[^>]+>/g, '');
    content = content.replace(/: Partial<[^>]+>/g, '');
    content = content.replace(/interface \w+ \{[^}]+\}/g, '');
    content = content.replace(/type \w+ = [^;]+;/g, '');
    return content;
}

function processDirectory(directory) {
    const files = fs.readdirSync(directory);

    files.forEach(file => {
        const filePath = path.join(directory, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            processDirectory(filePath);
        } else if (file.endsWith('.tsx')) {
            const content = fs.readFileSync(filePath, 'utf8');
            const newContent = removeTypeAnnotations(content);
            const newPath = filePath.replace('.tsx', '.jsx');

            fs.writeFileSync(newPath, newContent);
            fs.unlinkSync(filePath);
            console.log(`Converted ${file} to JSX`);
        }
    });
}

// Start from the components directory
processDirectory(path.resolve(__dirname, 'src/components'));