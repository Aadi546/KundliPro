/**
 * Client-Side Database Module - KundliPro
 * Uses Dexie.js for IndexedDB operations.
 */

import Dexie from 'dexie';

export const db = new Dexie('KundliProDB');

db.version(1).stores({
  customers: '++id, name, dateOfBirth, city, createdAt'
});

/** Save a new customer profile */
export async function addCustomer(customer) {
  const newCustomer = {
    ...customer,
    createdAt: new Date().toISOString(),
  };
  return await db.customers.add(newCustomer);
}

/** Update an existing customer profile */
export async function updateCustomer(id, customer) {
  return await db.customers.update(Number(id), customer);
}

/** Delete a customer profile */
export async function deleteCustomer(id) {
  return await db.customers.delete(Number(id));
}

/** Retrieve all customer profiles sorted by creation date (newest first) */
export async function getAllCustomers() {
  const list = await db.customers.toArray();
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/** Search customers by name or city */
export async function searchCustomers(query) {
  if (!query) return await getAllCustomers();
  const lowerQuery = query.toLowerCase();
  const list = await db.customers.toArray();
  return list
    .filter(c => 
      c.name.toLowerCase().includes(lowerQuery) || 
      c.city.toLowerCase().includes(lowerQuery)
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/** Export entire database to JSON string */
export async function exportDatabaseJSON() {
  const data = await db.customers.toArray();
  return JSON.stringify(data, null, 2);
}

/** Import customer database from JSON array */
export async function importDatabaseJSON(jsonStr) {
  try {
    const list = JSON.parse(jsonStr);
    if (!Array.isArray(list)) throw new Error('Invalid backup format');
    
    // Clear and batch-add
    await db.customers.clear();
    for (const item of list) {
      delete item.id; // Allow IndexedDB to auto-increment fresh IDs
      await db.customers.add(item);
    }
    return true;
  } catch (err) {
    console.error('Import error:', err);
    throw err;
  }
}
