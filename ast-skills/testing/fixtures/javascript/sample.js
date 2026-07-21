function greet(name) {
  console.log('hello', name);
  return name;
}

var counter = 0;
function increment() {
  counter = counter + 1;
}

// TODO: replace this with a real implementation
function placeholder() {
  return null;
}

class Widget extends Base {
  render() {
    return greet('widget');
  }
}

module.exports = { greet, Widget };
