function* generator(){
    let c 
   let a =  yield c;
   let b = yield  a + 2;
    return 3;
}
let gen = generator()
console.log(gen.next(3))
console.log(gen.next(4))
console.log(gen.next())