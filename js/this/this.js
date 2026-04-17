// 'use strict';
function baz() {
    // 当前调用栈是：baz
    // 因此，当前调用位置是全局作用域
        
    console.log( this);
    bar(); // <-- bar的调用位置
}

function bar() {
    // 当前调用栈是：baz --> bar
    // 因此，当前调用位置在baz中
     
    console.log( this);
    foo(); // <-- foo的调用位置
}

function foo() {
    // 当前调用栈是：baz --> bar --> foo
    // 因此，当前调用位置在bar中
    
    console.log( this);
}
const name = "global";

function outer() {
  const name = "outer";
  inner(); // 直接调用
}

function inner() {
  console.log(name); // 走作用域链，输出 global
  console.log(this); // 看调用方式，不看写在哪里
}

// outer();
const a = { tag: "A", show };
const b = { tag: "B" };
function show() {
    console.log(this.tag);
  }
  

  
//   a.show();            // ?
//   show();              // ?
//   show.call(b);        // ?
//   const f = a.show;
//   f();                 // ?
//   const g = a.show.bind(b);
//   g();                 // ?
//   new (function () {
//     this.tag = "N";
//     this.show = show;
//     this.show();       // ?
//   })();
  // 我的答案：  A undefined B A B N

  function fn(...args){
    console.log(this,args);
}
let obj = {
    myname:"张三"
}

fn.apply(obj,[1,2]); // this会变成传入的obj，传入的参数必须是一个数组；
fn(1,2) // this指向window
// fn.apply(null,[1,2]); // this指向window
// fn.apply(undefined,[1,2]); // this指向window