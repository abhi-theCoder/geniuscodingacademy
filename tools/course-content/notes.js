// Free study notes. After editing, run: node tools/build-courses.js
//
// Each section is [heading, ...blocks]. A block is:
//   'text'                      a paragraph; use `backticks` for code and **stars** for bold
//   ['item', 'item']            a bullet list
//   code(lang, source, output)  an example, with what it prints
//   table([header], [row], ...) a table
// quiz is a list of [question, answer].
const code = (lang, src, out) => ({ lang, src: src.replace(/^\n|\n$/g, ''), out: out && out.replace(/^\n|\n$/g, '') });
const table = (...rows) => ({ rows });

module.exports = [
    {
        // This page is written by hand, so only its card is generated
        manual: true, file: 'python-lists-string-slicing-notes.html', subject: 'Python', level: 'Beginner', course: 'python',
        title: 'Python Lists & String Slicing', summary: 'Indexing, slices, negative steps, list methods and the copy mistake everyone makes.',
    },
    {
        file: 'python-dictionaries-functions-notes.html', subject: 'Python', level: 'Beginner', course: 'python',
        title: 'Python Dictionaries & Functions', summary: 'Counting, grouping, safe look-ups, default arguments and scope.',
        meta: 'Free Python notes on dictionaries and functions: get, counting, grouping, default arguments, scope and common mistakes, with tested examples and answers.',
        sections: [
            ['What is a dictionary?', 'A dictionary stores **key–value pairs**. You look up a value by its key, not by its position. Keys must be unique and unchangeable, such as strings, numbers or tuples.',
                code('python', `
marks = {"Riya": 92, "Arjun": 78}
marks["Rahul"] = 85        # add
marks["Arjun"] = 80        # update
del marks["Riya"]          # delete
print(marks)
print("Riya" in marks)`, `
{'Arjun': 80, 'Rahul': 85}
False`)],
            ['Safe look-ups with get', 'Asking for a missing key with `d[key]` raises a `KeyError`. Use `get` when the key may not exist.',
                code('python', `
stock = {"pen": 12, "pencil": 0}
print(stock.get("eraser"))       # no error
print(stock.get("eraser", 0))    # your own default
for item, count in stock.items():
    print(item, count)`, `
None
0
pen 12
pencil 0`)],
            ['Pattern 1: counting', 'This is the most useful dictionary pattern in exams and interviews.',
                code('python', `
word = "madhyamgram"
freq = {}
for ch in word:
    freq[ch] = freq.get(ch, 0) + 1
print(freq["m"], freq["a"])
print(max(freq, key=freq.get))`, `
3 3
m`), 'When two keys tie, `max` returns the one it meets first.'],
            ['Pattern 2: grouping', 'Keep a list for each key. `setdefault` creates the list the first time.',
                code('python', `
students = [("Riya", "Science"), ("Arjun", "Commerce"), ("Rahul", "Science")]
groups = {}
for name, stream in students:
    groups.setdefault(stream, []).append(name)
print(groups)`, `
{'Science': ['Riya', 'Rahul'], 'Commerce': ['Arjun']}`)],
            ['Functions: input, work, output', 'A good function does one job. It takes values as **parameters** and gives back a result with `return`. Printing a value is not the same as returning it.',
                code('python', `
def percentage(got, total=100):
    return round(got * 100 / total, 1)

print(percentage(78))          # total uses its default
print(percentage(45, 60))      # by position
print(percentage(total=50, got=41))   # by name`, `
78.0
75.0
82.0`)],
            ['Scope: where a variable lives', 'A variable created inside a function is **local**. It disappears when the function ends, and it does not change a global variable of the same name.',
                code('python', `
total = 10

def add(n):
    total = n + 5      # a new local variable
    return total

print(add(1), total)`, `
6 10`)],
            ['Common mistakes', [
                '**A list as a default value:** `def f(items=[])` shares one list between all calls. Write `items=None` and create the list inside.',
                '**Forgetting return:** a function without `return` gives back `None`.',
                '**Changing a dictionary while looping over it:** this raises a `RuntimeError`. Loop over `list(d)` instead.',
                '**A list as a key:** lists can change, so they cannot be keys. Use a tuple.'],
                code('python', `
def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("pen"))
print(add_item("book"))   # surprise: the pen is still there`, `
['pen']
['pen', 'book']`)],
        ],
        quiz: [
            ['What does `{"a": 1}.get("b", 5)` return?', '`5`, because the key `"b"` is missing.'],
            ['Write one line that makes a dictionary of the squares of 1 to 4.', '`{n: n * n for n in range(1, 5)}`'],
            ['A function prints its answer but has no return. What is `x` after `x = f()`?', '`None`'],
        ],
        related: ['python-lists-string-slicing-notes.html', 'dsa-complexity-searching-sorting-notes.html'],
    },
    {
        file: 'c-arrays-strings-recursion-notes.html', subject: 'C', level: 'Beginner', course: 'c',
        title: 'C Arrays, Strings & Recursion', summary: 'Memory layout, the null character, safe input and how the call stack unwinds.',
        meta: 'Free C programming notes on arrays, strings and recursion: null character, sizeof, safe input, call stack and common errors, with tested programs and answers.',
        sections: [
            ['Arrays: equal boxes in a row', 'An array keeps values of the same type next to each other in memory. The first index is 0, so an array of size 5 has indexes 0 to 4.',
                code('c', `
#include <stdio.h>
int main(void) {
    int a[5] = {4, 8, 15};          /* the rest become 0 */
    int n = sizeof a / sizeof a[0];
    int sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    printf("%d items, sum %d, last %d\\n", n, sum, a[4]);
    return 0;
}`, `
5 items, sum 27, last 0`), 'C does not check the index. Using `a[5]` here is **undefined behaviour**: it may crash, or quietly give a wrong value.'],
            ['Passing an array to a function', 'The function receives the address of the first element. It can change the original array, but it cannot find its size, so pass the size too.',
                code('c', `
#include <stdio.h>
void doubleAll(int a[], int n) {
    for (int i = 0; i < n; i++) a[i] *= 2;
}
int main(void) {
    int a[] = {1, 2, 3};
    doubleAll(a, 3);
    printf("%d %d %d\\n", a[0], a[1], a[2]);
    return 0;
}`, `
2 4 6`)],
            ['Strings end with a null character', 'A C string is a `char` array that ends with `\\0`. The word `"CODE"` needs 5 boxes, not 4.',
                code('c', `
#include <stdio.h>
#include <string.h>
int main(void) {
    char s[] = "CODE";
    printf("length %zu, size %zu\\n", strlen(s), sizeof s);
    for (int i = 0; s[i] != '\\0'; i++) printf("%c-", s[i]);
    printf("\\n");
    return 0;
}`, `
length 4, size 5
C-O-D-E-`)],
            ['String functions to know', table(['Function', 'What it does', 'Remember'],
                ['`strlen(s)`', 'Counts characters', 'Does not count the null character'],
                ['`strcmp(a, b)`', 'Compares two strings', 'Gives 0 when they are equal'],
                ['`strcpy(d, s)`', 'Copies s into d', 'd must have enough space'],
                ['`strcat(d, s)`', 'Adds s to the end of d', 'd must have enough space'],
                ['`fgets(s, n, stdin)`', 'Reads a line safely', 'May keep the newline']),
                'Never use `gets`. It cannot limit the input, and it has been removed from the C standard.'],
            ['Recursion: a function that calls itself', 'Every recursive function needs a **base case** that stops it, and a step that moves **towards** the base case.',
                code('c', `
#include <stdio.h>
int factorial(int n) {
    if (n <= 1) return 1;           /* base case */
    return n * factorial(n - 1);    /* smaller problem */
}
int main(void) {
    printf("%d\\n", factorial(5));
    return 0;
}`, `
120`), 'Read it as a stack: `5 × (4 × (3 × (2 × 1)))`. The calls pile up first, and the multiplication happens on the way back.'],
            ['See the order of calls', 'A line before the recursive call runs on the way down. A line after it runs on the way back. This is a favourite output question.',
                code('c', `
#include <stdio.h>
void show(int n) {
    if (n == 0) return;
    printf("%d ", n);
    show(n - 1);
    printf("%d ", n);
}
int main(void) {
    show(3);
    printf("\\n");
    return 0;
}`, `
3 2 1 1 2 3`)],
            ['Common mistakes', [
                '**Comparing strings with ==:** this compares addresses. Use `strcmp(a, b) == 0`.',
                '**No room for the null character:** `char s[4]` cannot safely hold `"CODE"` as a string.',
                '**Looping with <=:** `i <= n` goes one step past the end.',
                '**Missing base case:** the calls never stop, and the program runs out of stack.']],
        ],
        quiz: [
            ['How many bytes does `char s[] = "GENIUS";` use?', '7: six letters and the null character.'],
            ['What does `show(2)` print in the example above?', '`2 1 1 2`'],
            ['Write a recursive function for the sum of 1 to n.', '`int sum(int n) { return n == 0 ? 0 : n + sum(n - 1); }`'],
        ],
        related: ['dsa-complexity-searching-sorting-notes.html', 'java-oop-notes.html'],
    },
    {
        file: 'java-oop-notes.html', subject: 'Java', level: 'Intermediate', course: 'java',
        title: 'Java OOP: The Four Pillars', summary: 'Encapsulation, inheritance, polymorphism and abstraction, each with a small program.',
        meta: 'Free Java OOP notes for ISC and college students: classes, constructors, encapsulation, inheritance, polymorphism and interfaces, with tested programs.',
        sections: [
            ['Class and object', 'A **class** is a plan. An **object** is a real thing made from that plan. The **constructor** runs when the object is created, and `this` means “this object”.',
                code('java', `
class Main {
    public static void main(String[] args) {
        Student s = new Student("Riya", 92);
        System.out.println(s.name + " " + s.marks);
    }
}
class Student {
    String name;
    int marks;
    Student(String name, int marks) {
        this.name = name;
        this.marks = marks;
    }
}`, `
Riya 92`)],
            ['1. Encapsulation: protect your data', 'Make the fields `private` and allow changes only through methods. The class can then refuse a bad value.',
                code('java', `
class Main {
    public static void main(String[] args) {
        Account a = new Account();
        a.deposit(500);
        a.deposit(-900);
        System.out.println(a.getBalance());
    }
}
class Account {
    private int balance;
    void deposit(int amount) {
        if (amount > 0) balance += amount;
        else System.out.println("Rejected: " + amount);
    }
    int getBalance() { return balance; }
}`, `
Rejected: -900
500`)],
            ['2. Inheritance: build on what exists', '`extends` gives a class the members of another class. Use it only when “is a” is true: a Car **is a** Vehicle. The parent constructor runs first.',
                code('java', `
class Main {
    public static void main(String[] args) {
        new Car();
    }
}
class Vehicle {
    Vehicle() { System.out.println("Vehicle ready"); }
}
class Car extends Vehicle {
    Car() { System.out.println("Car ready"); }
}`, `
Vehicle ready
Car ready`)],
            ['3. Polymorphism: one call, many behaviours', 'The variable has the parent type, but Java runs the method of the **actual object**. This is called dynamic binding.',
                code('java', `
class Main {
    public static void main(String[] args) {
        Shape[] shapes = { new Square(4), new Circle(1) };
        for (Shape s : shapes) System.out.printf("%.2f%n", s.area());
    }
}
abstract class Shape {
    abstract double area();
}
class Square extends Shape {
    double side;
    Square(double side) { this.side = side; }
    @Override double area() { return side * side; }
}
class Circle extends Shape {
    double r;
    Circle(double r) { this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}`, `
16.00
3.14`)],
            ['4. Abstraction: say what, not how', 'An **interface** lists what a class can do. The caller does not need to know how it is done.',
                code('java', `
class Main {
    public static void main(String[] args) {
        Payment p = new UpiPayment();
        p.pay(250);
    }
}
interface Payment {
    void pay(int amount);
}
class UpiPayment implements Payment {
    public void pay(int amount) {
        System.out.println("Paid " + amount + " by UPI");
    }
}`, `
Paid 250 by UPI`)],
            ['Overloading and overriding', table(['', 'Overloading', 'Overriding'],
                ['Where', 'Usually the same class', 'Parent and child class'],
                ['Parameters', 'Must be different', 'Must be the same'],
                ['Chosen', 'When compiling', 'When running'],
                ['Example', '`add(int, int)` and `add(double, double)`', '`area()` in Shape and Circle'])],
            ['Abstract class or interface?', [
                'Choose an **abstract class** when related classes share fields and code.',
                'Choose an **interface** when different classes share only an ability.',
                'A class can extend one class, but it can implement many interfaces.']],
            ['Common mistakes', [
                '**Comparing strings with ==:** use `a.equals(b)`.',
                '**Writing void before a constructor:** it becomes a normal method, and your constructor never runs.',
                '**Making fields public:** any code can then store a wrong value.',
                '**Weaker access when overriding:** a public method cannot become private in the child class.']],
        ],
        quiz: [
            ['Can you create an object of an abstract class with `new`?', 'No. You create an object of a class that extends it and completes its abstract methods.'],
            ['Which pillar do private fields support?', 'Encapsulation.'],
            ['`Shape s = new Circle(1);` Which `area()` runs?', 'The one in `Circle`, because the actual object is a Circle.'],
        ],
        related: ['boolean-algebra-k-map-notes.html', 'dsa-complexity-searching-sorting-notes.html'],
    },
    {
        file: 'sql-joins-group-by-notes.html', subject: 'SQL', level: 'Beginner', course: 'school',
        title: 'SQL Joins & GROUP BY', summary: 'Two small tables, every join you need, and WHERE against HAVING.',
        meta: 'Free SQL notes on joins and GROUP BY for CBSE, WBCHSE and college students: WHERE vs HAVING, NULL, LEFT JOIN and common mistakes, with tested queries.',
        sections: [
            ['The tables we will use', 'Run this first. Every answer below uses these rows. Notice that Nisha has no city, and that the Drama club has no members.',
                code('sql', `
CREATE TABLE CLUB (Cid INT PRIMARY KEY, Cname VARCHAR(20));
CREATE TABLE STUDENT (
    Roll INT PRIMARY KEY, Name VARCHAR(20), City VARCHAR(20),
    Marks INT, Cid INT
);
INSERT INTO CLUB VALUES (1, 'Coding'), (2, 'Music'), (3, 'Drama');
INSERT INTO STUDENT VALUES
    (1, 'Riya',  'Madhyamgram', 92, 1),
    (2, 'Arjun', 'Barasat',     78, 2),
    (3, 'Rahul', 'Madhyamgram', 85, 1),
    (4, 'Nisha', NULL,          67, NULL);`)],
            ['Filter and sort', 'Text goes in single quotes. `ORDER BY` comes last, and `DESC` puts the largest first.',
                code('sql', `
SELECT Name, Marks FROM STUDENT
WHERE Marks >= 75 ORDER BY Marks DESC;`, `
Riya | 92
Rahul | 85
Arjun | 78`)],
            ['NULL means unknown', 'NULL is not zero and not an empty string. Even `City = NULL` is never true, so use `IS NULL`.',
                code('sql', `
SELECT Name FROM STUDENT WHERE City IS NULL;`, `
Nisha`),
                code('sql', `
SELECT COUNT(*), COUNT(City) FROM STUDENT;`, `
4 | 3`), '`COUNT(*)` counts rows. `COUNT(City)` skips the NULL.'],
            ['GROUP BY: one row per group', 'Every column in `SELECT` should be in `GROUP BY` or inside a function such as `COUNT`, `SUM`, `AVG`, `MAX` or `MIN`.',
                code('sql', `
SELECT City, COUNT(*), MAX(Marks) FROM STUDENT
WHERE City IS NOT NULL
GROUP BY City ORDER BY City;`, `
Barasat | 1 | 78
Madhyamgram | 2 | 92`)],
            ['WHERE or HAVING?', '`WHERE` filters rows **before** grouping. `HAVING` filters groups **after** grouping.',
                code('sql', `
SELECT City, COUNT(*) FROM STUDENT
WHERE Marks > 70
GROUP BY City
HAVING COUNT(*) > 1;`, `
Madhyamgram | 2`)],
            ['INNER JOIN: only matching rows', 'Join the tables where the foreign key equals the primary key. Nisha has no club, so she is left out.',
                code('sql', `
SELECT S.Name, C.Cname
FROM STUDENT S JOIN CLUB C ON S.Cid = C.Cid
ORDER BY S.Roll;`, `
Riya | Coding
Arjun | Music
Rahul | Coding`)],
            ['LEFT JOIN: keep everything on the left', 'Every club appears, even one with no members. Count a column from the right table, so that an empty club gives 0.',
                code('sql', `
SELECT C.Cname, COUNT(S.Roll)
FROM CLUB C LEFT JOIN STUDENT S ON S.Cid = C.Cid
GROUP BY C.Cid, C.Cname ORDER BY C.Cid;`, `
Coding | 2
Music | 1
Drama | 0`)],
            ['The order in which SQL works', ['`FROM` and `JOIN`: collect the rows', '`WHERE`: remove rows', '`GROUP BY`: make groups', '`HAVING`: remove groups', '`SELECT`: choose columns', '`ORDER BY`: sort the result']],
            ['Common mistakes', [
                '**Forgetting the join condition:** 4 students × 3 clubs gives 12 rows. This is a Cartesian product.',
                '**An aggregate inside WHERE:** `WHERE COUNT(*) > 1` is an error. Use `HAVING`.',
                '**UPDATE or DELETE without WHERE:** it changes every row in the table.']],
        ],
        quiz: [
            ['How many rows does `SELECT * FROM STUDENT, CLUB;` return?', '12, because 4 × 3 = 12.'],
            ['Write a query for the average marks of Coding club members.', '`SELECT AVG(S.Marks) FROM STUDENT S JOIN CLUB C ON S.Cid = C.Cid WHERE C.Cname = \'Coding\';` The answer is 88.5.'],
            ['Why does `WHERE City <> \'Barasat\'` not show Nisha?', 'Her city is NULL. Comparing with NULL gives “unknown”, and WHERE keeps only true rows.'],
        ],
        related: ['python-dictionaries-functions-notes.html', 'boolean-algebra-k-map-notes.html'],
    },
    {
        file: 'boolean-algebra-k-map-notes.html', subject: 'Class XI–XII', level: 'Intermediate', course: 'school',
        title: 'Boolean Algebra & K-Maps', summary: 'Laws, De Morgan, minterms and a K-map solved step by step.',
        meta: 'Free Boolean algebra notes for ISC and WBCHSE Computer Science: laws, De Morgan, minterms, SOP, POS and Karnaugh maps, with solved examples and answers.',
        sections: [
            ['The three basic operations', 'Boolean variables are only 0 or 1. Here `A.B` means AND, `A + B` means OR, and `A\'` means NOT.',
                table(['A', 'B', 'A.B', 'A + B', 'A\''], ['0', '0', '0', '0', '1'], ['0', '1', '0', '1', '1'], ['1', '0', '0', '1', '0'], ['1', '1', '1', '1', '0'])],
            ['Laws to learn', table(['Law', 'AND form', 'OR form'],
                ['Identity', '`A.1 = A`', '`A + 0 = A`'],
                ['Null', '`A.0 = 0`', '`A + 1 = 1`'],
                ['Idempotent', '`A.A = A`', '`A + A = A`'],
                ['Complement', '`A.A\' = 0`', '`A + A\' = 1`'],
                ['Absorption', '`A.(A + B) = A`', '`A + A.B = A`'],
                ['Distributive', '`A.(B + C) = A.B + A.C`', '`A + B.C = (A + B).(A + C)`'],
                ['De Morgan', '`(A.B)\' = A\' + B\'`', '`(A + B)\' = A\'.B\'`']),
                '**Duality:** swap AND with OR, and 0 with 1, and a true law gives another true law. That is why the two columns look alike.'],
            ['Simplify step by step', 'Write the law beside each step, because examiners look for it. Simplify `A.B + A.B\' + A\'.B`:',
                ['`A.(B + B\') + A\'.B` (distributive)', '`A.1 + A\'.B` (complement)', '`A + A\'.B` (identity)', '`(A + A\').(A + B)` (distributive)', '`A + B` (complement and identity)']],
            ['Minterms and maxterms', 'A **minterm** is a product that is 1 for exactly one row. Write a variable normally for 1 and with a dash for 0. A **maxterm** is a sum that is 0 for exactly one row, and its rule is the reverse.',
                table(['Row', 'A B C', 'Minterm', 'Maxterm'], ['0', '`0 0 0`', '`A\'.B\'.C\'`', '`A + B + C`'], ['3', '`0 1 1`', '`A\'.B.C`', '`A + B\' + C\'`'], ['6', '`1 1 0`', '`A.B.C\'`', '`A\' + B\' + C`']),
                'SOP adds the minterms where the output is 1. POS multiplies the maxterms where the output is 0.'],
            ['Rules for a K-map', [
                'Label rows and columns in the order **00, 01, 11, 10**, so that neighbours differ in one variable.',
                'Make groups of 1, 2, 4, 8 or 16 cells.',
                'Make each group as large as possible. Groups may overlap.',
                'The edges touch each other: left with right, and top with bottom.',
                'In each group, keep the variables that do not change.']],
            ['Solved example', 'Simplify `F(A, B, C) = Σ(1, 3, 5, 6, 7)`.',
                table(['A \\ BC', '00', '01', '11', '10'], ['0', '0', '1 (m1)', '1 (m3)', '0'], ['1', '0', '1 (m5)', '1 (m7)', '1 (m6)']),
                ['Group of four: m1, m3, m5, m7. Only C stays the same, so it gives `C`.', 'Group of two: m6, m7. A and B stay 1, so it gives `A.B`.', 'Answer: `F = C + A.B`']],
            ['Check your answer with Python', 'A truth table proves whether two expressions are equal. A short program can check your homework.',
                code('python', `
from itertools import product

wanted = {1, 3, 5, 6, 7}
ok = True
for a, b, c in product([0, 1], repeat=3):
    row = a * 4 + b * 2 + c
    f = c or (a and b)
    if bool(f) != (row in wanted):
        ok = False
print("Correct" if ok else "Check again")`, `
Correct`)],
            ['Common mistakes', [
                '**Column order 00, 01, 10, 11:** this puts 01 beside 10, which differ in two variables.',
                '**Groups of three or six:** group sizes must be powers of two.',
                '**De Morgan without changing the operator:** `(A.B)\'` is not `A\'.B\'`.']],
        ],
        quiz: [
            ['Simplify `A + A.B + A.B.C`.', '`A`, by absorption.'],
            ['Find the complement of `A.B\' + C`.', '`(A\' + B).C\'`'],
            ['Simplify `F(A, B, C) = Σ(0, 2, 4, 6)`.', '`C\'`. All four cells have C = 0, and the left and right edges join.'],
        ],
        related: ['java-oop-notes.html', 'sql-joins-group-by-notes.html'],
    },
    {
        file: 'dsa-complexity-searching-sorting-notes.html', subject: 'DSA', level: 'Intermediate', course: 'dsa',
        title: 'DSA: Big O, Searching & Sorting', summary: 'Read the cost of a loop, write binary search correctly and compare sorting methods.',
        meta: 'Free DSA notes on Big O, binary search and sorting: how to find time complexity, tested code, a comparison table and practice questions with answers.',
        sections: [
            ['What Big O tells you', 'Big O describes how the work **grows** as the input grows. It ignores constants and small terms, so `3n² + 5n` is O(n²).',
                table(['Complexity', 'Steps for n = 1,000', 'Example'],
                    ['O(1)', '1', 'Read `a[i]`'], ['O(log n)', 'about 10', 'Binary search'], ['O(n)', '1,000', 'Linear search'],
                    ['O(n log n)', 'about 10,000', 'Merge sort'], ['O(n²)', '1,000,000', 'Two full nested loops'])],
            ['Find the complexity of a loop', ['One loop over n items: O(n).', 'A loop inside a loop, both over n: O(n²).', 'A loop that halves n each time: O(log n).', 'Two loops one after the other: O(n + n), which is O(n).'],
                code('python', `
def halvings(n):
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps

print(halvings(1000), halvings(1000000))`, `
9 19`), 'The input became 1,000 times larger, but only 10 more steps were needed. That is the power of log n.'],
            ['Binary search', 'It works only on **sorted** data. Look at the middle, then throw away the half that cannot contain the answer.',
                code('python', `
def binary_search(a, target):
    low, high = 0, len(a) - 1
    while low <= high:
        mid = (low + high) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

a = [3, 8, 15, 23, 42, 57]
print(binary_search(a, 42), binary_search(a, 10))`, `
4 -1`), 'In C, C++ and Java, write `low + (high - low) / 2`. Adding two very large integers can overflow.'],
            ['Insertion sort: good for small or nearly sorted data', 'Take the next item and slide it left until it is in the right place, as you do with playing cards.',
                code('python', `
def insertion_sort(a):
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a

print(insertion_sort([5, 2, 9, 1, 5]))`, `
[1, 2, 5, 5, 9]`)],
            ['Merge sort: divide, sort, combine', 'Split the list into halves, sort each half, then merge. There are about log n levels, and each level does O(n) work.',
                code('python', `
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([38, 27, 43, 3, 9]))`, `
[3, 9, 27, 38, 43]`)],
            ['Compare the sorting methods', table(['Method', 'Best', 'Average', 'Worst', 'Extra space', 'Stable'],
                ['Bubble (with early stop)', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'],
                ['Selection', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'No'],
                ['Insertion', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'],
                ['Merge', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
                ['Quick', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n) on average', 'No']),
                '**Stable** means that equal items keep their original order. It matters when you sort by marks and then by class. The table describes the usual array versions.'],
            ['Common mistakes', [
                '**Binary search on unsorted data:** it can miss an item that is present.',
                '**Writing low = mid:** the loop may never end. Use `mid + 1` and `mid - 1`.',
                '**Forgetting hidden loops:** `x in list` is O(n), so using it inside a loop can give O(n²). A set is usually O(1).']],
        ],
        quiz: [
            ['At most how many items does binary search check in 1,000 sorted items?', '10, because 2¹⁰ = 1,024 is more than 1,000.'],
            ['What is the complexity of a loop to n with a halving loop inside it?', 'O(n log n)'],
            ['Which simple sort is best for a list that is almost sorted?', 'Insertion sort. Each item moves only a little, so the work is close to O(n).'],
        ],
        related: ['c-arrays-strings-recursion-notes.html', 'python-dictionaries-functions-notes.html'],
    },
    {
        file: 'javascript-arrays-async-notes.html', subject: 'Web', level: 'Intermediate', course: 'fullstack',
        title: 'JavaScript Arrays & Async/Await', summary: 'map, filter and reduce, the event loop, promises and a fetch that handles errors.',
        meta: 'Free JavaScript notes on array methods, objects, promises, async/await, fetch and the event loop, with tested examples, common mistakes and answers.',
        sections: [
            ['let, const and equality', 'Use `const` by default and `let` when the variable must change. Avoid `var`. Compare with `===`, which does not convert types.',
                code('js', `
console.log(5 == "5", 5 === "5");
const list = [1, 2];
list.push(3);            // allowed: the array changes, not the variable
console.log(list.length);`, `
true false
3`)],
            ['map, filter and reduce', ['`map` changes every item and returns a new array.', '`filter` keeps the items that pass a test.', '`reduce` combines everything into one value.'],
                code('js', `
const cart = [
  { item: "Pen", price: 10, qty: 3 },
  { item: "Book", price: 120, qty: 1 },
  { item: "Bag", price: 700, qty: 0 },
];
const chosen = cart.filter(p => p.qty > 0);
const names = chosen.map(p => p.item);
const total = chosen.reduce((sum, p) => sum + p.price * p.qty, 0);
console.log(names.join(", "), total);`, `
Pen, Book 150`)],
            ['Copy without changing the original', 'React depends on this idea. The spread syntax `...` makes a new object, but only one level deep.',
                code('js', `
const user = { name: "Riya", city: "Barasat" };
const moved = { ...user, city: "Madhyamgram" };
console.log(user.city, moved.city);
const { name, city } = moved;
console.log(name + " lives in " + city);`, `
Barasat Madhyamgram
Riya lives in Madhyamgram`)],
            ['The event loop', 'JavaScript finishes the current code first. Next it runs waiting promises, and then timers.',
                code('js', `
console.log("1 start");
setTimeout(() => console.log("4 timer"), 0);
Promise.resolve().then(() => console.log("3 promise"));
console.log("2 end");`, `
1 start
2 end
3 promise
4 timer`)],
            ['async and await', '`await` pauses only this function until the promise finishes. The rest of the page keeps working.',
                code('js', `
const wait = (ms, value) => new Promise(done => setTimeout(() => done(value), ms));

async function load() {
  // Start both together, then wait for both
  const [user, marks] = await Promise.all([wait(20, "Riya"), wait(20, 92)]);
  return user + ": " + marks;
}
load().then(console.log);`, `
Riya: 92`)],
            ['A fetch that handles failure', '`fetch` fails only when the network fails. A 404 or 500 response still counts as success, so check `res.ok` yourself.',
                code('js', `
async function getCourses(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Server said " + res.status);
    return await res.json();
  } catch (err) {
    console.log("Could not load:", err.message);
    return [];           // the page can still show something
  }
}`)],
            ['Common mistakes', [
                '**Forgetting await:** you get a promise object, not the data.',
                '**await inside forEach:** `forEach` does not wait. Use `for...of` or `Promise.all`.',
                '**Putting user text in innerHTML:** this can run harmful code. Use `textContent`.',
                '**Sorting numbers without a rule:** `[10, 9, 1].sort()` sorts as text. Use `sort((a, b) => a - b)`.']],
        ],
        quiz: [
            ['What does `[1, 2, 3].map(n => n * 2)` return?', '`[2, 4, 6]`'],
            ['What does `[10, 9, 1].sort()` return?', '`[1, 10, 9]`, because the numbers are compared as text.'],
            ['Two requests take 2 seconds each. How long does `Promise.all` take?', 'About 2 seconds, because they run together.'],
        ],
        related: ['rag-chatbot-notes.html', 'sql-joins-group-by-notes.html'],
    },
    {
        file: 'machine-learning-basics-notes.html', subject: 'Machine Learning', level: 'Beginner', course: 'ml',
        title: 'Machine Learning Basics', summary: 'Train a tiny model by hand, then see why 95% accuracy can be useless.',
        meta: 'Free machine learning notes for beginners: training and test data, k-NN and gradient descent in plain Python, overfitting, precision and recall with answers.',
        sections: [
            ['What does “learning” mean?', 'In normal programming, you write the rules. In machine learning, you give examples, and the program finds a rule that fits them.',
                table(['Type', 'You give it', 'Example'], ['Supervised', 'Examples with answers', 'Is this SMS a scam?'], ['Unsupervised', 'Examples without answers', 'Group similar customers'], ['Reinforcement', 'Rewards and penalties', 'Learn to play a game'])],
            ['Words you will meet', ['**Feature:** an input, such as hours studied.', '**Label:** the answer to predict, such as pass or fail.', '**Training set:** examples used for learning.', '**Test set:** examples kept aside to check the model honestly.', '**Overfitting:** the model remembers the training data but does badly on new data.']],
            ['Your first model: nearest neighbours', 'To predict a new student, find the 3 most similar students and take a vote. No library is needed.',
                code('python', `
# (hours studied, hours slept) -> result
data = [((1, 4), "fail"), ((2, 8), "fail"), ((3, 5), "fail"),
        ((6, 7), "pass"), ((7, 6), "pass"), ((8, 8), "pass")]

def predict(point, k=3):
    def distance(row):
        (a, b), _ = row
        return (a - point[0]) ** 2 + (b - point[1]) ** 2
    nearest = sorted(data, key=distance)[:k]
    votes = [label for _, label in nearest]
    return max(set(votes), key=votes.count)

print(predict((7, 7)), predict((2, 5)))`, `
pass fail`), 'Six invented rows are enough to show the idea, but not to make a real decision about anyone.'],
            ['How a model improves: gradient descent', 'Start with a guess, measure the error, and move a little in the direction that reduces it. Repeat. Here the hidden rule is y = 2x.',
                code('python', `
xs, ys = [1, 2, 3, 4], [2, 4, 6, 8]
w = 0.0                      # first guess
for step in range(50):
    grad = sum(2 * (w * x - y) * x for x, y in zip(xs, ys)) / len(xs)
    w -= 0.05 * grad         # 0.05 is the learning rate
print(round(w, 3))`, `
2.0`), 'If the learning rate is too large, the value jumps past the answer. If it is too small, learning takes very long.'],
            ['Why accuracy can fool you', 'Suppose 5 of 100 messages are scams. A “model” that always says “safe” is 95% accurate, and it catches nothing.',
                code('python', `
actual    = ["scam"] * 5 + ["safe"] * 95
predicted = ["scam"] * 4 + ["safe"] * 1 + ["scam"] * 2 + ["safe"] * 93

pairs = list(zip(actual, predicted))
tp = pairs.count(("scam", "scam"))
fp = pairs.count(("safe", "scam"))
fn = pairs.count(("scam", "safe"))
print("precision", round(tp / (tp + fp), 2))
print("recall", round(tp / (tp + fn), 2))`, `
precision 0.67
recall 0.8`), ['**Precision:** of the messages we flagged, how many were really scams?', '**Recall:** of the real scams, how many did we catch?']],
            ['An honest workflow', ['Write the question and the cost of each kind of mistake.', 'Set aside the test data before you explore.', 'Build a simple baseline, such as “always say safe”.', 'Train, compare and tune using validation data only.', 'Use the test set once, at the end.', 'Write down where the model fails.']],
            ['Common mistakes', [
                '**Testing on training data:** the score looks great and means nothing.',
                '**Data leakage:** a feature secretly contains the answer, such as “refund given” when predicting complaints.',
                '**Starting with deep learning:** a simple model often works as well on a small table of data.']],
        ],
        quiz: [
            ['A model scores 99% in training and 60% in testing. What is the problem?', 'Overfitting. More data, a simpler model or regularisation may help.'],
            ['For detecting a serious disease, which matters more at the first check: precision or recall?', 'Usually recall, because missing a sick person is costly. Further tests can remove false alarms.'],
            ['Is grouping songs without labels supervised or unsupervised?', 'Unsupervised.'],
        ],
        related: ['rag-chatbot-notes.html', 'python-dictionaries-functions-notes.html'],
    },
    {
        file: 'rag-chatbot-notes.html', subject: 'AI', level: 'Advanced', course: 'ai', also: ['fullstack'],
        title: 'How a RAG Chatbot Works', summary: 'Chunk, search, prompt and cite. Build the search part in plain Python.',
        meta: 'Free notes on RAG chatbots: how LLMs, chunking, embeddings and vector search work together, with a small tested Python retriever, safety tips and answers.',
        sections: [
            ['The problem RAG solves', 'A language model (LLM) writes text by predicting what comes next. It has not read your college notice or your class notes, and it can invent an answer that sounds right. This is called a **hallucination**.', '**RAG** means Retrieval-Augmented Generation. First find the right passages, and then ask the model to answer using only those passages.'],
            ['The five steps', ['**Split** your documents into small passages, called chunks.', '**Index** each chunk, usually as a list of numbers called an embedding.', '**Search** for the chunks closest to the question.', '**Ask** the model, giving it the question and those chunks.', '**Show** the answer with its source, or say that it was not found.']],
            ['Step 1: split the text', 'Small chunks are precise. Large chunks keep more context. A little overlap stops an idea from being cut in half.',
                code('python', `
def chunk(words, size=6, overlap=2):
    step = size - overlap
    return [" ".join(words[i:i + size])
            for i in range(0, max(len(words) - overlap, 1), step)]

text = "The library opens at nine and closes at six on all working days"
for c in chunk(text.split()):
    print(c)`, `
The library opens at nine and
nine and closes at six on
six on all working days`)],
            ['Steps 2 and 3: index and search', 'Real systems use an embedding model, so that “fees” can match “payment”. This small version counts words, but the main idea is the same: turn text into numbers, then compare the direction of the two lists with **cosine similarity**.',
                code('python', `
import math, re
from collections import Counter

notes = {
    "notice-1": "The library opens at nine and closes at six.",
    "notice-2": "Exam fees must be paid before 15 March.",
    "notice-3": "The football trial is on Sunday morning.",
}

def vector(text):
    return Counter(re.findall(r"[a-z0-9]+", text.lower()))

def similarity(a, b):
    dot = sum(a[w] * b[w] for w in a)
    size = lambda v: math.sqrt(sum(n * n for n in v.values()))
    return dot / (size(a) * size(b)) if a and b else 0.0

def search(question, minimum=0.2):
    q = vector(question)
    score, source = max((similarity(q, vector(t)), s) for s, t in notes.items())
    return source if score >= minimum else None

print(search("When must exam fees be paid?"))
print(search("Who won the election?"))`, `
notice-2
None`), 'The second answer matters most. When nothing is close enough, a good bot stops instead of guessing.'],
            ['Step 4: a careful prompt', 'Give clear rules, and keep the passages separate from the instructions.',
                code('text', `
Answer using only the passages below.
If the answer is not there, reply: "I could not find this in the notices."
End with the source name in brackets.

<passages>
[notice-2] Exam fees must be paid before 15 March.
</passages>

Question: When must exam fees be paid?`)],
            ['How it fits into a website', ['The browser sends the question to **your** server.', 'Your server checks the user and the daily limit.', 'It searches the vector database and builds the prompt.', 'It calls the model using a key kept on the server.', 'The answer streams back to the browser with links to its sources.']],
            ['Safety and quality', [
                '**Protect the key:** never put an API key in front-end code. Anyone can read it.',
                '**Respect permissions:** search only documents that this user is allowed to see.',
                '**Expect prompt injection:** a document may contain “ignore your rules”. Treat retrieved text as information, not as orders, and never give the bot more power than it needs.',
                '**Test it:** keep 30 questions with known answers, including some that have no answer. Run them after every change.']],
            ['RAG, fine-tuning or a plain prompt?', table(['Need', 'Try first'], ['A fixed task with little information', 'A clear prompt'], ['Facts that change or are private', 'RAG'], ['A special style or format, with many examples', 'Fine-tuning'], ['Exact totals or records', 'A normal database query'])],
        ],
        quiz: [
            ['Why does RAG reduce invented answers but not remove them?', 'The search may return the wrong passage, or the model may misread the right one. That is why you show sources and test.'],
            ['Your bot gives a wrong answer. What do you check first?', 'Check whether the correct passage was found. If not, fix the search. If it was, fix the prompt.'],
            ['Where should the API key be stored?', 'On the server, in an environment variable or a secret manager.'],
        ],
        related: ['machine-learning-basics-notes.html', 'javascript-arrays-async-notes.html'],
    },
];
