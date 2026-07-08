const fs = require('fs');

const csvData = `name,email,mobile_without_country_code
John Doe,john.doe@example.com,9876543210
Sarah Johnson,sarah.johnson@example.com,9876543211
Rajesh Patel,rajesh.patel@example.com,9876543212
Priya Singh,priya.singh@example.com,9876543213`;

fs.writeFileSync('test_data.csv', csvData);

async function testUpload() {
  const formData = new FormData();
  const fileBlob = new Blob([fs.readFileSync('test_data.csv')], { type: 'text/csv' });
  formData.append('file', fileBlob, 'test_data.csv');

  const res = await fetch('http://localhost:5000/api/import', {
    method: 'POST',
    body: formData
  });

  const json = await res.json();
  console.log(JSON.stringify(json, null, 2));
}

testUpload().catch(console.error);
