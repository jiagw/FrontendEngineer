// JavaScript 创建对象三种方式：工厂函数 / 构造函数+原型 / class
'use strict';

function generateInstanceId() {
    return Math.random();
}

// ------------------------------
// 1) 工厂函数：闭包私有 + 外部共享静态
// ------------------------------
const factoryStats = {
    source: 'FactoryFunction',
    createdCount: 0,
};

function createUserByFactory(userName, userAge) {
    factoryStats.createdCount++;
    const instanceId = generateInstanceId();
    let privateNote = '工厂函数私有数据';

    return {
        userName,
        userAge,
        sayHi() {
            console.log(`[Factory] id=${instanceId}, name=${this.userName}, age=${this.userAge}`);
        },
        getPrivateNote() {
            return privateNote;
        },
        setPrivateNote(nextValue) {
            privateNote = String(nextValue);
        },
        getFactoryStats() {
            return factoryStats;
        },
    };
}

const factoryUserA = createUserByFactory('张三', 12);
const factoryUserB = createUserByFactory('赵四', 18);
factoryUserA.sayHi();
console.log('factory created:', factoryStats.createdCount);
console.log('factory shared object:', factoryUserA.getFactoryStats() === factoryUserB.getFactoryStats());

// ------------------------------
// 2) 构造函数 + 原型：共享方法 + WeakMap 私有
// ------------------------------
const constructorPrivateStore = new WeakMap();

function UserByConstructor(userName, userAge) {
    if (!(this instanceof UserByConstructor)) {
        return new UserByConstructor(userName, userAge);
    }

    UserByConstructor.sharedStats.createdCount++;
    this.userName = userName;
    this.userAge = userAge;
    Object.defineProperty(this, 'instanceId', {
        value: generateInstanceId(),
        enumerable: true,
        writable: false,
        configurable: false,
    });
    constructorPrivateStore.set(this, '构造函数私有数据');
}

UserByConstructor.sharedStats = {
    source: 'ConstructorFunction',
    createdCount: 0,
};

UserByConstructor.prototype.sayHi = function () {
    console.log(`[Constructor] id=${this.instanceId}, name=${this.userName}, age=${this.userAge}`);
};

UserByConstructor.prototype.getPrivateNote = function () {
    return constructorPrivateStore.get(this);
};

UserByConstructor.prototype.getSharedStats = function () {
    return UserByConstructor.sharedStats;
};

const constructorUserA = new UserByConstructor('王五', 20);
const constructorUserB = new UserByConstructor('孙七', 21);
constructorUserA.sayHi();
console.log('constructor created:', UserByConstructor.sharedStats.createdCount);
console.log(
    'constructor shared object:',
    constructorUserA.getSharedStats() === constructorUserB.getSharedStats(),
);

// ------------------------------
// 3) class：static 共享 + # 私有字段
// ------------------------------
class UserByClass {
    static sharedStats = {
        source: 'Class',
        createdCount: 0,
    };

    #instanceId;
    #privateNote;

    constructor(userName, userAge) {
        UserByClass.sharedStats.createdCount++;
        this.userName = userName;
        this.userAge = userAge;
        this.#instanceId = generateInstanceId();
        this.#privateNote = 'class 私有数据';
    }

    get instanceId() {
        return this.#instanceId;
    }

    sayHi() {
        console.log(`[Class] id=${this.#instanceId}, name=${this.userName}, age=${this.userAge}`);
    }

    getPrivateNote() {
        return this.#privateNote;
    }

    static getCreatedCount() {
        return this.sharedStats.createdCount;
    }
}

const classUserA = new UserByClass('张华', 10);
const classUserB = new UserByClass('周九', 11);
classUserA.sayHi();
console.log('class created:', UserByClass.getCreatedCount());
console.log('class shared object:', UserByClass.sharedStats === UserByClass.sharedStats);




