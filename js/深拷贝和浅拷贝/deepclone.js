'use strict';

function deepClone(obj, hash = new WeakMap()) {
 
    if (obj === null || typeof obj !== 'object') return obj;
  
    if (hash.has(obj)) return hash.get(obj);
  
    // 处理 Date
    if (obj instanceof Date) return new Date(obj);
    // 处理正则
    if (obj instanceof RegExp) return new RegExp(obj);
  
    const clone = Array.isArray(obj) ? [] : {};
    hash.set(obj, clone);
  
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clone[key] = deepClone(obj[key], hash);
      }
    }
  
    return clone;
}
export { deepClone };

