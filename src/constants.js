export const Languages = {
  javascript: {
    id: "javascript",
    label: "JavaScript",
    version: "Node.js 22.08.0",
    judge0Id: 102,
    filename: "solution.js",
    code: `function greet(name) {\n  console.log("Hello, " + name + "!");\n}\n\ngreet("Guest");\n`
  },
  typescript: {
    id: "typescript",
    label: "TypeScript",
    version: "5.6.2",
    judge0Id: 101,
    filename: "solution.ts",
    code: `function greet(name: string): void {\n  console.log("Hello, " + name + "!");\n}\n\ngreet("Guest");\n`
  },
  python: {
    id: "python",
    label: "Python",
    version: "3.13.2",
    judge0Id: 109,
    filename: "solution.py",
    code: `def greet(name):\n    print(f"Hello, {name}!")\n\ngreet("User")\n`
  },
  java: {
    id: "java",
    label: "Java",
    version: "OpenJDK 17.0.6",
    judge0Id: 91,
    filename: "Main.java",
    code: `public class Solution {\n    public static void main(String[] args) {\n        System.out.println("Hello World");\n    }\n}\n`
  },
  cpp: {
    id: "cpp",
    label: "C++",
    version: "GCC 14.1.0",
    judge0Id: 105,
    filename: "solution.cpp",
    code: `#include <iostream>\n\nint main() {\n    std::cout << "Hello World" << std::endl;\n    return 0;\n}\n`
  }
};

export const DEFAULT_LANGUAGE = "javascript";

export const getLanguageConfig = (langKey) =>
  Languages[langKey] || Languages[DEFAULT_LANGUAGE];

export const Language_Versions = Object.fromEntries(
  Object.values(Languages).map((lang) => [lang.label, lang.version])
);

export const Code_Snippets = Object.fromEntries(
  Object.values(Languages).map((lang) => [lang.label, lang.code])
);

export const File_Names = Object.fromEntries(
  Object.values(Languages).map((lang) => [lang.label, lang.filename])
);






