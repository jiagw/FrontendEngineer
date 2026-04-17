function myNew(fn,...args){
    console.log(fn,args)
 
    const obj = Object.create(fn.prototype)
    // 等价于   const obj = {}
    // Object.setPrototypeOf(obj, fn.prototype)
    const result = fn.apply(obj, args)
    return typeof result === 'object' &&  result !== null || typeof result === 'function' ? result: obj
}

function Person(name, age) {
    this.name = name
    this.age = age
}

const person = myNew(Person, 'John', 20)
console.log(person)