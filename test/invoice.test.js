const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function assertFigures(order, expectedInvoice, expectedCheckout) {
  const { rows, ...invoiceTotals } = invoice.computeInvoiceFigures(order);
  const { lines, taxable, ...checkoutTotals } = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(
    { ...invoiceTotals, gst: rows.map(({ gstPercent, lineTax }) => [gstPercent, lineTax]) },
    expectedInvoice
  );
  assert.deepEqual(
    { ...checkoutTotals, taxable, gst: lines.map(({ gstPercent, tax }) => [gstPercent, tax]) },
    expectedCheckout
  );
}

test('#1001 uses the 5% and 12% HSN slabs on the invoice', () => {
  // A saved line can carry an HSN without a stored GST rate.
  const order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: undefined },
      { name: 'Ghee', price: 300, qty: 1, hsn: '0405', gstRate: undefined }
    ]
  };

  assertFigures(order, {
    subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546,
    gst: [[5, 10], [12, 36]]
  }, {
    subtotal: 500, discount: 0, taxable: 500, tax: 46, cgst: 23, sgst: 23, total: 546,
    gst: [[5, 10], [12, 36]]
  });
});

test('#1002 applies SAVE10 before GST on the invoice', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [{ name: 'Tea', price: 300, qty: 2, hsn: '0902', gstRate: 18 }]
  };

  assertFigures(order, {
    subtotal: 600, discount: 60, tax: 97.2, cgst: 48.6, sgst: 48.6, total: 637.2,
    gst: [[18, 97.2]]
  }, {
    subtotal: 600, discount: 60, taxable: 540, tax: 97.2, cgst: 48.6, sgst: 48.6, total: 637.2,
    gst: [[18, 97.2]]
  });
});

test('#1004 honors the SAVE10 cap on the invoice', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Coffee', price: 560, qty: 4, hsn: '0901', gstRate: 18 }]
  };

  assertFigures(order, {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2,
    gst: [[18, 376.2]]
  }, {
    subtotal: 2240, discount: 150, taxable: 2090, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2,
    gst: [[18, 376.2]]
  });
});

test('CURRENT BEHAVIOUR: #1008 matches checkout at 18% without a coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 100, qty: 2, hsn: '0902', gstRate: undefined },
      { name: 'Coffee', price: 150, qty: 1, hsn: '0901', gstRate: 18 }
    ]
  };

  assertFigures(order, {
    subtotal: 350, discount: 0, tax: 63, cgst: 31.5, sgst: 31.5, total: 413,
    gst: [[18, 36], [18, 27]]
  }, {
    subtotal: 350, discount: 0, taxable: 350, tax: 63, cgst: 31.5, sgst: 31.5, total: 413,
    gst: [[18, 36], [18, 27]]
  });
});

test('invoice matches checkout for mixed HSN slabs and capped SAVE10', () => {
  const order = {
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 560, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 560, qty: 2, hsn: '0405' }
    ]
  };

  assertFigures(order, {
    subtotal: 2240, discount: 150, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65,
    gst: [[5, 52.25], [12, 125.4]]
  }, {
    subtotal: 2240, discount: 150, taxable: 2090, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65,
    gst: [[5, 52.25], [12, 125.4]]
  });
});
