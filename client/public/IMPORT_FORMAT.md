# Domain Question Import Format

To import questions into the system, upload a `.docx` (Word) file. The system reads the text line-by-line. Use the following structure.

## 1. Multiple Choice Questions (MCQ)
Start the section with `[MCQ]`.

**Format:**
```text
[MCQ]
Question: Your question text here?
Option A: First Option
Option B: Second Option
Option C: Third Option
Option D: Fourth Option
Answer: B
```

**Notes:**
- Prefix `Question:` is mandatory.
- Options must start with `Option` (e.g., `Option A:`, `Option 1:`).
- `Answer:` must be A, B, C, or D.

---

## 2. Programming Questions
Start the section with `[CODE]`.

**Format:**
```text
[CODE]
Title: Program Title (e.g., Reverse a String)
Description: Write a function to reverse a string...
Difficulty: easy
Input: hello
Output: olleh
Input: world
Output: dlrow
```

**Notes:**
- `Title:` marks the start of a new question.
- `Difficulty:` can be `easy`, `medium`, or `hard`.
- `Input:` and `Output:` pairs define test cases. 
- You can add multiple key-value pairs of Input/Output for multiple test cases.

## Example Document Content
```text
[MCQ]
Question: What is 2 + 2?
Option A: 3
Option B: 4
Option C: 5
Option D: 6
Answer: B

Question: What is the capital of France?
Option A: London
Option B: Berlin
Option C: Paris
Option D: Madrid
Answer: C

[CODE]
Title: Sum of Two Numbers
Description: Write a function that takes two numbers and returns their sum.
Difficulty: easy
Input: 2 3
Output: 5
Input: 10 20
Output: 30
```
