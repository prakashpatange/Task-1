const express = require('express');
const CodeExecutor = require('../utils/codeExecutor');

const router = express.Router();
const executor = new CodeExecutor();

// Test code execution endpoint
router.post('/execute', async (req, res) => {
  try {
    const { code, language, input } = req.body;
    
    if (!code || !language) {
      return res.status(400).json({ 
        error: 'Code and language are required' 
      });
    }

    // Validate code for security
    executor.validateCode(code, language);
    
    console.log(`🧪 Executing ${language} code`);
    const result = await executor.executeCode(code, language, input);
    
    res.json({
      success: true,
      result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Code execution error:', error);
    res.status(400).json({ 
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Get sample code for testing
router.get('/samples/:language', (req, res) => {
  const { language } = req.params;
  
  const samples = {
    javascript: {
      hello: 'console.log("Hello, World!");',
      fibonacci: `function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log("Fibonacci sequence:");
for (let i = 0; i < 10; i++) {
  console.log(\`F(\${i}) = \${fibonacci(i)}\`);
}`,
      sorting: `const numbers = [64, 34, 25, 12, 22, 11, 90];

function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}

console.log("Original:", numbers);
console.log("Sorted:", bubbleSort([...numbers]));`
    },
    python: {
      hello: 'print("Hello, World!")',
      fibonacci: `def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print("Fibonacci sequence:")
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")`,
      sorting: `numbers = [64, 34, 25, 12, 22, 11, 90]

def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

print("Original:", numbers)
print("Sorted:", bubble_sort(numbers.copy()))`
    },
    java: {
      hello: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,
      fibonacci: `public class Main {
    public static int fibonacci(int n) {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
    }
    
    public static void main(String[] args) {
        System.out.println("Fibonacci sequence:");
        for (int i = 0; i < 10; i++) {
            System.out.println("F(" + i + ") = " + fibonacci(i));
        }
    }
}`
    }
  };

  const languageSamples = samples[language];
  if (!languageSamples) {
    return res.status(404).json({ 
      error: `No samples available for ${language}` 
    });
  }

  res.json({
    language,
    samples: languageSamples,
    timestamp: new Date().toISOString()
  });
});

// System health check for code execution
router.get('/health', async (req, res) => {
  try {
    const tests = [
      { language: 'javascript', code: 'console.log("test");' },
      { language: 'python', code: 'print("test")' }
    ];

    const results = {};
    
    for (const test of tests) {
      try {
        const result = await executor.executeCode(test.code, test.language);
        results[test.language] = {
          status: 'ok',
          output: result.output,
          executionTime: result.executionTime
        };
      } catch (error) {
        results[test.language] = {
          status: 'error',
          error: error.message
        };
      }
    }

    const allHealthy = Object.values(results).every(r => r.status === 'ok');
    
    res.status(allHealthy ? 200 : 500).json({
      status: allHealthy ? 'healthy' : 'unhealthy',
      executors: results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;