import selfsigned from "selfsigned";
import fs from "fs";

// Generate a self-signed certificate
const attrs = [{ name: 'commonName', value: 'localhost' }];
const perms = selfsigned.generate(attrs, {days: 345});

selfsigned.generate(attrs, (err, perms) => {
    if (err) {
        console.error('Error generating self-signed certificate:', err);
        return;
    }
    // Save the certificate and key to files
    fs.writeFileSync('cert.pem', pems.cert);
    fs.writeFileSync('key.pem', pems.private);
    console.log('Self-signed certificate generated successfully.');
});
