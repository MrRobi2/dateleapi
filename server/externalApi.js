const axios = require('axios');
require('dotenv').config();
const querystring = require('querystring');

const API_CONFIG = {
  baseURL: process.env.EXTERNAL_API_URL || 'https://admin.numlit.eu',
  endpoint: process.env.EXTERNAL_API_ENDPOINT || '/feeds/robot_api.php',
  username: process.env.EXTERNAL_API_USERNAME || 'robotrpa',
  api_token: process.env.EXTERNAL_API_TOKEN || ''
};

// Create axios instance with form-url-encoded header
const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded'
  }
});

// Transform external API order data to our database format
function transformOrderToSale(order) {
  // Extract product information from the products string
  // Format: |Nr. 1|Cat: clasa2|Cod unic: F10546|Cantitate: 36|Pret total: 171.717876|
  const products = order.products || '';
  const productMatch = products.match(/Cat:\s*([^|]+)/);
  const quantityMatch = products.match(/Cantitate:\s*(\d+)/);
  
  const category = productMatch ? productMatch[1].trim() : order.billing_city || 'Orders';
  const quantity = quantityMatch ? parseInt(quantityMatch[1]) : 1;
  
  // Keep original API field names for table display, add computed fields for analytics
  return {
    id: order.id,
    time: order.time || new Date().toISOString(),
    contact_firstname: order.contact_firstname || '',
    contact_lastname: order.contact_lastname || '',
    contact_email: order.contact_email || '',
    contact_phone: order.contact_phone || '',
    billing_city: order.billing_city || '',
    billing_judet: order.billing_judet || '',
    status: order.status || '',
    value_total: order.value_total || 0,
    payment_method: order.payment_method || '',
    curier: order.curier || '',
    awb: order.awb || '',
    products: order.products || '',
    // Computed fields for analytics
    category: category,
    quantity: quantity
  };
}

// Get all orders from external API
async function getAllOrders() {
  try {
    const formData = querystring.stringify({
      username: API_CONFIG.username,
      api_token: API_CONFIG.api_token
    });
    
    const response = await apiClient.post(API_CONFIG.endpoint, formData);
    
    // API returns {success: 1, orders: [...]} or similar structure
    let orders = response.data.orders || response.data.data || (Array.isArray(response.data) ? response.data : []);
    
    // Transform all orders to our format
    const transformedOrders = orders.map((order, index) => ({
      ...transformOrderToSale(order),
      _index: index // Add index for local operations
    }));
    
    return transformedOrders;
  } catch (error) {
    console.error('Error fetching from external API:', error.message);
    throw new Error(`Failed to fetch orders: ${error.message}`);
  }
}

// Get single order by ID
async function getOrderById(id) {
  try {
    const orders = await getAllOrders();
    return orders.find(order => order.id === id || order.id === String(id));
  } catch (error) {
    console.error('Error fetching order by ID:', error.message);
    throw error;
  }
}

// Create new order (POST to external API)
async function createOrder(orderData) {
  try {
    const formData = querystring.stringify({
      username: API_CONFIG.username,
      api_token: API_CONFIG.api_token,
      action: 'create',
      ...orderData
    });
    
    const response = await apiClient.post(API_CONFIG.endpoint, formData);
    return transformOrderToSale(response.data);
  } catch (error) {
    console.error('Error creating order:', error.message);
    throw new Error(`Failed to create order: ${error.message}`);
  }
}

// Update order (PUT request - your API may not support this)
async function updateOrder(id, orderData) {
  try {
    const formData = querystring.stringify({
      username: API_CONFIG.username,
      api_token: API_CONFIG.api_token,
      action: 'update',
      id: id,
      ...orderData
    });
    
    const response = await apiClient.post(API_CONFIG.endpoint, formData);
    return transformOrderToSale(response.data);
  } catch (error) {
    console.error('Error updating order:', error.message);
    throw new Error(`Failed to update order: ${error.message}`);
  }
}

// Delete order (DELETE request - your API may not support this)
async function deleteOrder(id) {
  try {
    const formData = querystring.stringify({
      username: API_CONFIG.username,
      api_token: API_CONFIG.api_token,
      action: 'delete',
      id: id
    });
    
    const response = await apiClient.post(API_CONFIG.endpoint, formData);
    return response.data;
  } catch (error) {
    console.error('Error deleting order:', error.message);
    throw new Error(`Failed to delete order: ${error.message}`);
  }
}

// Test API connection
async function testConnection() {
  try {
    const formData = querystring.stringify({
      username: API_CONFIG.username,
      api_token: API_CONFIG.api_token
    });
    
    const response = await apiClient.post(API_CONFIG.endpoint, formData);
    if (response.data.success === 1) {
      console.log('✓ External API connection successful');
      return true;
    } else {
      console.error('✗ External API returned error:', response.data.message);
      return false;
    }
  } catch (error) {
    console.error('✗ External API connection failed:', error.message);
    return false;
  }
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder,
  testConnection,
  transformOrderToSale
};
