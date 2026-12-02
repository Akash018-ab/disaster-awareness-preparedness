/**
 * ResilienceHub - 100% Offline Client-Side IndexedDB Database Engine
 * High-reliability local storage layer for disaster survival operations.
 * Stores Incident Reports, Survival Gear Inventories, Family Safety Plans,
 * Emergency Contacts, and Drill History with zero internet required.
 */

const DB_NAME = "ResilienceHub_Emergency_DB";
const DB_VERSION = 1;

class DisasterDatabase {
    constructor() {
        this.db = null;
        this.isReady = false;
    }

    /**
     * Initialize IndexedDB schema and object stores
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // 1. Incident & Survivor Reports Store
                if (!db.objectStoreNames.contains("incident_reports")) {
                    const incidentStore = db.createObjectStore("incident_reports", { keyPath: "id" });
                    incidentStore.createIndex("hazardType", "hazardType", { unique: false });
                    incidentStore.createIndex("severity", "severity", { unique: false });
                    incidentStore.createIndex("syncStatus", "syncStatus", { unique: false });
                    incidentStore.createIndex("timestamp", "timestamp", { unique: false });
                }

                // 2. Survival Inventory & Supply Expiry Store
                if (!db.objectStoreNames.contains("survival_inventory")) {
                    const inventoryStore = db.createObjectStore("survival_inventory", { keyPath: "id" });
                    inventoryStore.createIndex("category", "category", { unique: false });
                    inventoryStore.createIndex("priority", "priority", { unique: false });
                }

                // 3. Family Evacuation & Medical Plans Store
                if (!db.objectStoreNames.contains("family_plans")) {
                    db.createObjectStore("family_plans", { keyPath: "id" });
                }

                // 4. Drill & Training History Store
                if (!db.objectStoreNames.contains("drill_history")) {
                    const drillStore = db.createObjectStore("drill_history", { keyPath: "id" });
                    drillStore.createIndex("timestamp", "timestamp", { unique: false });
                }

                // 5. Offline Emergency Contacts Registry
                if (!db.objectStoreNames.contains("emergency_contacts")) {
                    const contactStore = db.createObjectStore("emergency_contacts", { keyPath: "id" });
                    contactStore.createIndex("region", "region", { unique: false });
                }
            };

            request.onsuccess = async (event) => {
                this.db = event.target.result;
                this.isReady = true;
                await this.seedInitialDataIfEmpty();
                resolve(this);
            };

            request.onerror = (event) => {
                console.error("IndexedDB initialization error:", event.target.error);
                reject(event.target.error);
            };
        });
    }

    /**
     * Seed initial offline emergency contacts and sample reports if database is fresh
     */
    async seedInitialDataIfEmpty() {
        const count = await this.count("incident_reports");
        if (count === 0) {
            const initialReports = [
                {
                    id: "INC-" + Date.now() + "-1",
                    hazardType: "earthquake",
                    title: "Road Collapse & Debris Blockage",
                    location: "Main Coastal Highway, KM 14",
                    coords: "Lat: 36.8120, Lng: 141.2150",
                    urgency: "Immediate Hazard",
                    description: "Fissure opened across northbound lanes. Power lines down across road. Impassable for passenger vehicles.",
                    reporterName: "Rescue Patrol Bravo",
                    contactPhone: "Local HAM Radio Ch. 4",
                    timestamp: new Date(Date.now() - 3600000).toISOString(),
                    syncStatus: "LOCALLY_STORED"
                },
                {
                    id: "INC-" + Date.now() + "-2",
                    hazardType: "flood",
                    title: "Evacuation Center Sandbag Demand",
                    location: "Community Center Ward 4",
                    coords: "Lat: 36.7950, Lng: 141.1890",
                    urgency: "Urgent Support Needed",
                    description: "Water approaching front doors. 42 shelter occupants present, including 8 infants. Need potable water and 200 sandbags.",
                    reporterName: "Shelter Coordinator Dave",
                    contactPhone: "+1-555-0199",
                    timestamp: new Date(Date.now() - 7200000).toISOString(),
                    syncStatus: "LOCALLY_STORED"
                }
            ];

            for (const r of initialReports) {
                await this.put("incident_reports", r);
            }
        }
    }

    /**
     * Generic Insert / Update Record
     */
    async put(storeName, data) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction([storeName], "readwrite");
            const store = tx.objectStore(storeName);
            const req = store.put(data);

            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Get Record by Primary Key
     */
    async get(storeName, key) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction([storeName], "readonly");
            const store = tx.objectStore(storeName);
            const req = store.get(key);

            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Get All Records from an Object Store
     */
    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction([storeName], "readonly");
            const store = tx.objectStore(storeName);
            const req = store.getAll();

            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Delete Record by Key
     */
    async delete(storeName, key) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction([storeName], "readwrite");
            const store = tx.objectStore(storeName);
            const req = store.delete(key);

            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Count Records in an Object Store
     */
    async count(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction([storeName], "readonly");
            const store = tx.objectStore(storeName);
            const req = store.count();

            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Clear all records in an Object Store
     */
    async clear(storeName) {
        return new Promise((resolve, reject) => {
            const tx = this.db.transaction([storeName], "readwrite");
            const store = tx.objectStore(storeName);
            const req = store.clear();

            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

    /**
     * Export Complete Database as Portable JSON for Peer-to-Peer / Offline Sharing
     */
    async exportDatabaseJSON() {
        const stores = ["incident_reports", "survival_inventory", "family_plans", "drill_history", "emergency_contacts"];
        const dump = {
            metadata: {
                app: "ResilienceHub Emergency Platform",
                database: DB_NAME,
                version: DB_VERSION,
                exportedAt: new Date().toISOString()
            },
            data: {}
        };

        for (const s of stores) {
            dump.data[s] = await this.getAll(s);
        }

        return JSON.stringify(dump, null, 2);
    }

    /**
     * Import Database from JSON Dump
     */
    async importDatabaseJSON(jsonString) {
        try {
            const parsed = JSON.parse(jsonString);
            if (!parsed.data) throw new Error("Invalid database backup structure.");

            for (const storeName of Object.keys(parsed.data)) {
                if (this.db.objectStoreNames.contains(storeName)) {
                    for (const item of parsed.data[storeName]) {
                        await this.put(storeName, item);
                    }
                }
            }
            return true;
        } catch (e) {
            console.error("Database import failed:", e);
            throw e;
        }
    }

    /**
     * Get Database Storage Estimate (Bytes used and Quota)
     */
    async getStorageStats() {
        if (navigator.storage && navigator.storage.estimate) {
            const est = await navigator.storage.estimate();
            return {
                usage: est.usage || 0,
                quota: est.quota || 0,
                usageKB: ((est.usage || 0) / 1024).toFixed(1),
                usageMB: ((est.usage || 0) / (1024 * 1024)).toFixed(2)
            };
        }
        return { usage: 0, quota: 0, usageKB: "0", usageMB: "0" };
    }
}

// Global Singleton Instance
window.disasterDB = new DisasterDatabase();
