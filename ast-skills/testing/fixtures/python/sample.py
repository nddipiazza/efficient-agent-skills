import os


def greet(name):
    print("hello", name)
    return name


def add_item(items=[]):
    items.append("x")
    return items


class Widget(Base):
    def render(self):
        return greet("widget")


def risky():
    try:
        return 1 / 0
    except:
        pass
