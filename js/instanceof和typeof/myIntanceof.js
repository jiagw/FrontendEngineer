// 手动实现instanceOf
//instanceof 本质是沿着对象的原型链向上查找，直到找到目标构造函数的 prototype
function myInstanceof(obj, Constructor){
    let proto = obj.__proto__;
    while (proto) {
      if (proto === Constructor.prototype) return true;
      proto = proto.__proto__;
    }
    return false;
}

// AI生成版 instanceof
function myInstanceof(obj, Constructor) {
    if (obj == null) return false; // null/undefined
    const objType = typeof obj;
    if (objType !== "object" && objType !== "function") return false;
  
    if (typeof Constructor !== "function") {
      throw new TypeError("Right-hand side of 'instanceof' is not callable");
    }
  
    let proto = Object.getPrototypeOf(obj);
    const targetProto = Constructor.prototype;
  
    while (proto !== null) {
      if (proto === targetProto) return true;
      proto = Object.getPrototypeOf(proto);
    }
    return false;
  }