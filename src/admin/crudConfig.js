/**
 * Config for the generic admin CRUD screens.
 * field types: text, number, textarea, checkbox, select, datetime, json
 * select options: array of [value,label] or a lookup name from /admin/lookups ('categories' | 'brands' | 'warehouses')
 */
export const CRUD = {
  categories: {
    title: 'Categories', singular: 'category',
    columns: [['id', 'ID'], ['icon', ''], ['name', 'Name'], ['slug', 'Slug'], ['parent_id', 'Parent', 'categories'], ['position', 'Pos'], ['is_active', 'Active']],
    fields: [
      ['name', 'Name', 'text', true], ['slug', 'Slug (URL handle)', 'text', true], ['parent_id', 'Parent (empty = top level group)', 'select', false, 'categories'],
      ['icon', 'Icon (emoji)', 'text'], ['position', 'Position', 'number'], ['seo_title', 'SEO title', 'text'], ['seo_description', 'SEO description', 'textarea'],
      ['show_in_menu', 'Show in menu', 'checkbox'], ['is_active', 'Active', 'checkbox'],
    ],
    defaults: { position: 0, show_in_menu: true, is_active: true },
  },
  brands: {
    title: 'Brands', singular: 'brand',
    columns: [['id', 'ID'], ['name', 'Name'], ['slug', 'Slug']],
    fields: [['name', 'Name', 'text', true], ['slug', 'Slug', 'text', true], ['logo_url', 'Logo URL', 'text']],
    defaults: {},
  },
  coupons: {
    title: 'Coupons', singular: 'coupon',
    columns: [['code', 'Code'], ['type', 'Type'], ['value', 'Value'], ['min_order', 'Min order'], ['max_discount', 'Max disc.'], ['used_count', 'Used'], ['is_active', 'Active']],
    fields: [
      ['code', 'Code', 'text', true], ['description', 'Description', 'text'], ['type', 'Type', 'select', true, [['percent', 'Percent'], ['flat', 'Flat amount']]],
      ['value', 'Value', 'number', true], ['min_order', 'Minimum order (₹)', 'number'], ['max_discount', 'Max discount (₹)', 'number'],
      ['starts_at', 'Starts at', 'datetime'], ['ends_at', 'Ends at', 'datetime'], ['usage_limit', 'Usage limit', 'number'], ['is_active', 'Active', 'checkbox'],
    ],
    defaults: { type: 'percent', min_order: 0, is_active: true },
  },
  banners: {
    title: 'Banners & Home Tiles', singular: 'banner',
    columns: [['id', 'ID'], ['placement', 'Placement'], ['title', 'Title'], ['link', 'Link'], ['position', 'Pos'], ['is_active', 'Active']],
    fields: [
      ['placement', 'Placement', 'select', true, [['home_hero', 'Home hero'], ['home_tile', 'Home tile']]], ['title', 'Title', 'text', true], ['subtitle', 'Subtitle', 'text'],
      ['cta_label', 'Button label', 'text'], ['link', 'Link (e.g. /collections/cement)', 'text', true], ['image_url', 'Image URL', 'text'], ['bg_color', 'Background colour', 'text'],
      ['position', 'Position', 'number'], ['starts_at', 'Starts at', 'datetime'], ['ends_at', 'Ends at', 'datetime'], ['is_active', 'Active', 'checkbox'],
    ],
    defaults: { placement: 'home_tile', cta_label: 'Shop Now', position: 0, is_active: true },
  },
  warehouses: {
    title: 'Warehouses / Dark stores', singular: 'warehouse',
    columns: [['id', 'ID'], ['name', 'Name'], ['address', 'Address'], ['is_active', 'Active']],
    fields: [['name', 'Name', 'text', true], ['address', 'Address', 'text'], ['lat', 'Latitude', 'number'], ['lng', 'Longitude', 'number'], ['is_active', 'Active', 'checkbox']],
    defaults: { is_active: true },
  },
  pincodes: {
    title: 'Pincodes & Serviceability', singular: 'pincode', pk: 'pincode',
    columns: [['pincode', 'Pincode'], ['area', 'Area'], ['warehouse_id', 'Warehouse', 'warehouses'], ['eta_minutes', 'ETA (min)'], ['is_serviceable', 'Serviceable']],
    fields: [
      ['pincode', 'Pincode', 'text', true], ['area', 'Area', 'text'], ['city', 'City', 'text'], ['state', 'State', 'text'],
      ['warehouse_id', 'Serving warehouse', 'select', true, 'warehouses'], ['eta_minutes', 'ETA', 'select', true, [[60, '60 min'], [90, '90 min'], [120, '120 min']]], ['is_serviceable', 'Serviceable', 'checkbox'],
    ],
    defaults: { city: 'Nizamabad', state: 'Telangana', eta_minutes: 60, is_serviceable: true },
  },
  riders: {
    title: 'Delivery Riders', singular: 'rider',
    columns: [['id', 'ID'], ['name', 'Name'], ['phone', 'Phone'], ['vehicle', 'Vehicle'], ['warehouse_id', 'Warehouse', 'warehouses'], ['status', 'Status']],
    fields: [
      ['name', 'Name', 'text', true], ['phone', 'Phone', 'text', true], ['vehicle', 'Vehicle', 'text'], ['warehouse_id', 'Warehouse', 'select', false, 'warehouses'],
      ['status', 'Status', 'select', true, [['available', 'Available'], ['busy', 'Busy'], ['offline', 'Offline']]],
    ],
    defaults: { status: 'available' },
  },
  articles: {
    title: 'Knowledge Hub Articles', singular: 'article',
    columns: [['id', 'ID'], ['title', 'Title'], ['category', 'Category'], ['is_published', 'Published']],
    fields: [
      ['title', 'Title', 'text', true], ['slug', 'Slug', 'text', true], ['category', 'Category', 'text', true], ['summary', 'Summary', 'textarea'],
      ['body', 'Body', 'textarea', true], ['cover_url', 'Cover URL', 'text'], ['is_published', 'Published', 'checkbox'],
    ],
    defaults: { is_published: true },
  },
  faqs: {
    title: 'FAQs', singular: 'FAQ',
    columns: [['id', 'ID'], ['topic', 'Topic'], ['question', 'Question'], ['position', 'Pos'], ['is_active', 'Active']],
    fields: [['topic', 'Topic', 'text', true], ['question', 'Question', 'text', true], ['answer', 'Answer', 'textarea', true], ['position', 'Position', 'number'], ['is_active', 'Active', 'checkbox']],
    defaults: { position: 0, is_active: true },
  },
  'content-pages': {
    title: 'Pages & Policies', singular: 'page',
    columns: [['id', 'ID'], ['slug', 'Slug'], ['title', 'Title'], ['type', 'Type']],
    fields: [['slug', 'Slug', 'text', true], ['type', 'Type', 'select', true, [['page', 'Page'], ['policy', 'Policy']]], ['title', 'Title', 'text', true], ['body', 'Body', 'textarea', true]],
    defaults: { type: 'page' },
  },
  testimonials: {
    title: 'Testimonials', singular: 'testimonial',
    columns: [['id', 'ID'], ['name', 'Name'], ['role', 'Role'], ['position', 'Pos'], ['is_active', 'Active']],
    fields: [['name', 'Name', 'text', true], ['role', 'Role', 'text'], ['quote', 'Quote', 'textarea'], ['video_url', 'Video URL', 'text'], ['position', 'Position', 'number'], ['is_active', 'Active', 'checkbox']],
    defaults: { position: 0, is_active: true },
  },
  'price-lists': {
    title: 'Price List Pages', singular: 'price list',
    columns: [['id', 'ID'], ['title', 'Title'], ['group_name', 'Group'], ['category_slug', 'Category'], ['brand_slug', 'Brand']],
    fields: [['title', 'Title', 'text', true], ['slug', 'Slug', 'text', true], ['group_name', 'Group', 'text', true], ['category_slug', 'Category slug', 'text'], ['brand_slug', 'Brand slug', 'text']],
    defaults: {},
  },
  'calculator-rates': {
    title: 'Construction Calculator Rates', singular: 'rate',
    columns: [['id', 'ID'], ['state', 'State'], ['city', 'City'], ['item', 'Item'], ['rate_per_sqft', '₹ / sq ft']],
    fields: [['state', 'State', 'text', true], ['city', 'City', 'text', true], ['item', 'Item key (cement, steel, paint…)', 'text', true], ['rate_per_sqft', 'Rate per sq ft (₹)', 'number', true]],
    defaults: {},
  },
};
