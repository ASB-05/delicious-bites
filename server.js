const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');
const PDFDocument = require('pdfkit');

const app = express();
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);

app.use(cors());
app.use(bodyParser.json());

app.post('/order', async (req, res) => {
  try {
    await client.connect();
    const db = client.db('restaurant');
    const orders = db.collection('orders');
    const orderData = {
      ...req.body,
      date: new Date()
    };
    const result = await orders.insertOne(orderData);
    res.status(200).send({ orderId: result.insertedId });
  } catch (e) {
    res.status(500).send({ error: e.message });
  }
});

app.get('/bill/:orderId', async (req, res) => {
  try {
    await client.connect();
    const db = client.db('restaurant');
    const orders = db.collection('orders');
    const order = await orders.findOne({ _id: new ObjectId(req.params.orderId) });

    // Debug: log the order object
    console.log('Order for PDF:', order);

    if (!order) {
      return res.status(404).send('Order not found');
    }

    // Generate PDF
    const doc = new PDFDocument();
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      let pdfData = Buffer.concat(buffers);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="bill.pdf"',
        'Content-Length': pdfData.length
      });
      res.send(pdfData);
    });

    // Fallbacks for missing data
    const user = order.user || {};
    const items = Array.isArray(order.items) ? order.items : [];
    const orderDate = order.date ? new Date(order.date).toLocaleString() : 'N/A';

    doc.fontSize(18).text('Delicious Bites - Order Bill', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Name: ${user.name || 'N/A'}`);
    doc.text(`Contact: ${user.contact || 'N/A'}`);
    doc.text(`Date: ${orderDate}`);
    doc.moveDown();
    doc.text('Order Details:');
    doc.moveDown(0.5);

    let total = 0;
    if (items.length > 0) {
      items.forEach(item => {
        doc.text(`${item.name || 'Item'} x ${item.qty || 0} = ₹${item.total ? item.total.toFixed(2) : '0.00'}`);
        total += item.total || 0;
      });
    } else {
      doc.text('No items found.');
    }
    doc.moveDown();
    doc.fontSize(14).text(`Total: ₹${total.toFixed(2)}`, { align: 'right' });
    doc.end();

  } catch (e) {
    console.error('PDF generation error:', e);
    res.status(500).send('Error generating bill');
  }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));