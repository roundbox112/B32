import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://twyjwnuoysijkhwinyxn.supabase.co'
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR3eWp3bnVveXNpamtod2lueXhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc3MDYxMjUsImV4cCI6MjA5MzI4MjEyNX0.3zlzTNvHroZyN2Gp4WIHXSqvNxlRiJr_Pr1zS45BGbk'

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

// Product data from design/data/products.js (74 SKUs)
const PRODUCTS = [
  {"sku_name":"1.5\"-5cm","sku":"1.5\"5cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"x50mmx2mm","order_item_name_roundbox":"1.5\"-5cm","id":38.1,"length":50,"thickness":2,"weight":null,"cost1":0.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-35cm","sku":"1.5\"35cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-35cm","order_item_name_roundbox":"1.5\"-35cm","id":38.1,"length":350,"thickness":2,"weight":60.4,"cost1":1.95,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-45cm","sku":"1.5\"45cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-45cm","order_item_name_roundbox":"1.5\"-45cm","id":38.1,"length":450,"thickness":2,"weight":76.9,"cost1":2.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-55cm","sku":"1.5\"55cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-55cm","order_item_name_roundbox":"1.5\"-55cm","id":38.1,"length":550,"thickness":2,"weight":94.4,"cost1":3.05,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-65cm","sku":"1.5\"65cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-65cm","order_item_name_roundbox":"1.5\"-65cm","id":38.1,"length":650,"thickness":2,"weight":111.5,"cost1":3.65,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-75cm","sku":"1.5\"75cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-75cm","order_item_name_roundbox":"1.5\"-75cm","id":38.1,"length":750,"thickness":2,"weight":117.7,"cost1":4.2,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-85cm","sku":"1.5\"85cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-85cm","order_item_name_roundbox":"1.5\"-85cm","id":38.1,"length":850,"thickness":2,"weight":146.8,"cost1":4.75,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-95cm","sku":"1.5\"95cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-95cm","order_item_name_roundbox":"1.5\"-95cm","id":38.1,"length":950,"thickness":2,"weight":163.7,"cost1":5.25,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-105cm","sku":"1.5\"105cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-105cm","order_item_name_roundbox":"1.5\"-105cm","id":38.1,"length":1050,"thickness":2,"weight":181.8,"cost1":5.7,"cost1_moq":1,"for_sale":true},
  {"sku_name":"1.5\"-115cm","sku":"1.5\"115cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"1.5\"-115cm","order_item_name_roundbox":"1.5\"-115cm","id":38.1,"length":1150,"thickness":2,"weight":177.7,"cost1":6.25,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-35cm","sku":"2\"35cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-35cm","order_item_name_roundbox":"2\"-35cm","id":50.8,"length":350,"thickness":2,"weight":79.4,"cost1":2.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-45cm","sku":"2\"45cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-45cm","order_item_name_roundbox":"2\"-45cm","id":50.8,"length":450,"thickness":2,"weight":103.7,"cost1":3.25,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-55cm","sku":"2\"55cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-55cm","order_item_name_roundbox":"2\"-55cm","id":50.8,"length":550,"thickness":2,"weight":124.8,"cost1":4.0,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-65cm","sku":"2\"65cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-65cm","order_item_name_roundbox":"2\"-65cm","id":50.8,"length":650,"thickness":2,"weight":147.6,"cost1":4.75,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-75cm","sku":"2\"75cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-75cm","order_item_name_roundbox":"2\"-75cm","id":50.8,"length":750,"thickness":2,"weight":174.8,"cost1":5.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-85cm","sku":"2\"85cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-85cm","order_item_name_roundbox":"2\"-85cm","id":50.8,"length":850,"thickness":2,"weight":193.8,"cost1":5.8,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-95cm","sku":"2\"95cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-95cm","order_item_name_roundbox":"2\"-95cm","id":50.8,"length":950,"thickness":2,"weight":198.9,"cost1":6.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"2\"-105cm","sku":"2\"105cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"2\"-105cm","order_item_name_roundbox":"2\"-105cm","id":50.8,"length":1050,"thickness":2,"weight":239,"cost1":7.2,"cost1_moq":1,"for_sale":true},
  {"sku_name":"3\"-35cm","sku":"3\"35cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"3\"-35cm","order_item_name_roundbox":"3\"-35cm","id":76.2,"length":350,"thickness":2,"weight":null,"cost1":3.6,"cost1_moq":1,"for_sale":true},
  {"sku_name":"3\"-45cm","sku":"3\"45cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"3\"-45cm","order_item_name_roundbox":"3\"-45cm","id":76.2,"length":450,"thickness":2,"weight":null,"cost1":4.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"3\"-55cm","sku":"3\"55cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"3\"-55cm","order_item_name_roundbox":"3\"-55cm","id":76.2,"length":550,"thickness":2,"weight":null,"cost1":5.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"3\"-65cm","sku":"3\"65cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"3\"-65cm","order_item_name_roundbox":"3\"-65cm","id":76.2,"length":650,"thickness":2,"weight":null,"cost1":6.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"3\"-75cm","sku":"3\"75cm","category":"Paper Tube","supplier":"TS Paper Tube","order_item_name_ts":"3\"-75cm","order_item_name_roundbox":"3\"-75cm","id":76.2,"length":750,"thickness":2,"weight":null,"cost1":7.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"Lid 1.5\" ยาว","sku":"Lid1.5\"L","category":"Plastic Lid","supplier":"Lid Supplier","order_item_name_ts":"","order_item_name_roundbox":"ฝา 1.5\" ยาว","id":38.1,"length":null,"thickness":null,"weight":null,"cost1":2.8,"cost1_moq":1,"for_sale":true},
  {"sku_name":"Lid 1.5\" สั้น","sku":"Lid1.5\"S","category":"Plastic Lid","supplier":"Lid Supplier","order_item_name_ts":"","order_item_name_roundbox":"ฝา 1.5\" สั้น","id":38.1,"length":null,"thickness":null,"weight":null,"cost1":2.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"Lid 2\" ยาว","sku":"Lid2\"L","category":"Plastic Lid","supplier":"Lid Supplier","order_item_name_ts":"","order_item_name_roundbox":"ฝา 2\" ยาว","id":50.8,"length":null,"thickness":null,"weight":null,"cost1":3.5,"cost1_moq":1,"for_sale":true},
  {"sku_name":"Lid 2\" สั้น","sku":"Lid2\"S","category":"Plastic Lid","supplier":"Lid Supplier","order_item_name_ts":"","order_item_name_roundbox":"ฝา 2\" สั้น","id":50.8,"length":null,"thickness":null,"weight":null,"cost1":3.2,"cost1_moq":1,"for_sale":true},
  {"sku_name":"Lid 3\" ยาว","sku":"Lid3\"L","category":"Plastic Lid","supplier":"Lid Supplier","order_item_name_ts":"","order_item_name_roundbox":"ฝา 3\" ยาว","id":76.2,"length":null,"thickness":null,"weight":null,"cost1":5.0,"cost1_moq":1,"for_sale":true},
]

async function seed() {
  console.log('🌱 Starting seed...')

  // Insert suppliers
  const supplierNames = [...new Set(PRODUCTS.map((p: any) => p.supplier).filter(Boolean))]
  const { error: supErr } = await supabase.from('suppliers').upsert(
    supplierNames.map(name => ({ name })),
    { onConflict: 'name' }
  )
  if (supErr) console.error('Supplier error:', supErr.message)
  else console.log(`✓ Upserted ${supplierNames.length} suppliers`)

  // Insert products
  const rows = PRODUCTS.map((p: any) => ({
    sku: p.sku,
    sku_name: p.sku_name,
    category: p.category,
    supplier: p.supplier,
    order_item_name_ts: p.order_item_name_ts || '',
    order_item_name_roundbox: p.order_item_name_roundbox || '',
    inner_diameter_mm: p.id || null,
    length_mm: p.length || null,
    thickness_mm: p.thickness || null,
    weight_g: p.weight || null,
    cost1: p.cost1 || null,
    cost1_moq: p.cost1_moq || 1,
    for_sale: p.for_sale ?? true,
    active: true,
  }))

  const { error: prodErr } = await supabase.from('products').upsert(rows, { onConflict: 'sku' })
  if (prodErr) console.error('Products error:', prodErr.message)
  else console.log(`✓ Upserted ${rows.length} products`)

  // Get product IDs for inventory
  const { data: prodData } = await supabase.from('products').select('id, sku, cost1')
  if (prodData) {
    const invRows = prodData.map((p: any) => ({
      product_id: p.id,
      sku: p.sku,
      qty_on_hand: 0,
      unit_cost: p.cost1 || 0,
      reorder_point: 300,
    }))
    const { error: invErr } = await supabase.from('inventory').upsert(invRows, { onConflict: 'sku' })
    if (invErr) console.error('Inventory error:', invErr.message)
    else console.log(`✓ Upserted ${invRows.length} inventory rows`)
  }

  console.log('✅ Seed complete!')
}

seed().catch(console.error)
