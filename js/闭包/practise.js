'use strict'

// 闭包理解
function outer() {
    let x = 1;
    function inner() {
        console.log(x);
    }
    return inner;
}
const fn = outer();
// fn();

function mutableState() {
    let n = 0
    return function() {
        n+=1
        return n
    }
}

const mutable = mutableState();
// console.log(mutable(), mutable(), mutable());

