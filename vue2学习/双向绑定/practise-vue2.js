class Dep {
  constructor() {
    this.subscribers = new Set();
  }
  depend() {
    if (activeEffect) this.subscribers.add(activeEffect);
  }
  notify() {
    this.subscribers.forEach((fn) => fn());
  }
}
let activeEffect;
function watchEffect(effect) {
  activeEffect = effect;
  effect();
  activeEffect = null;
}
function defineReactive(obj, key, value) {
  const dep = new Dep();
  Object.defineProperty(obj, key, {
    get() {
      dep.depend();
      return value;
    },
    set(newValue) {
        if(value === newValue) return
        value = newValue
        dep.notify()
    },
  });
}
function reactiveV2(data){
    Object.keys(data).forEach(key=>defineReactive(data,key,data[key]))
    return(data)
}
function setupVue2Demo(){
    let state = reactiveV2({message:"hellow world"})
    const input = document.getElementById("v2-input")
    const output = document.getElementById('v2-output')
    const random = document.getElementById('v2-random')
    watchEffect(()=>{
        input.value = state.message
        output.textContent = state.message
    })
    input.addEventListener('input',(e)=>{
        state.message = e.target.value
    })
    random.addEventListener('click',()=>{
        state.message = Math.random()
    })
}
setupVue2Demo();
