function Person(name, age) {
  this.name = name;
  this.age = age;
}

Person.prototype.introduce = function () {
  return "我是" + this.name + "，今年" + this.age + "岁。";
};

Person.prototype.birthday = function () {
  this.age += 1;
  return this.age;
};

Person.createAnonymous = function () {
  return new Person("匿名用户", 0);
};

var p1 = new Person("小明", 18);
console.log(p1.introduce());
console.log("明年年龄：", p1.birthday());

var guest = Person.createAnonymous();
console.log(guest.introduce());
