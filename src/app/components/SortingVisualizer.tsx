import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, SkipForward, SkipBack, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion } from 'motion/react';

type SortingAlgorithm = 'bubble' | 'selection' | 'insertion' | 'quick' | 'merge';
type CodeLanguage = 'java' | 'python';

interface Step {
  array: number[];
  comparing?: number[];
  swapping?: number[];
  sorted?: number[];
  current?: number;
  description: string;
}

const algorithmCode = {
  java: {
    bubble: `public static void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                // Swap elements
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}`,
    selection: `public static void selectionSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        int minIndex = i;
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIndex]) {
                minIndex = j;
            }
        }
        // Swap minimum with current position
        int temp = arr[i];
        arr[i] = arr[minIndex];
        arr[minIndex] = temp;
    }
}`,
    insertion: `public static void insertionSort(int[] arr) {
    int n = arr.length;
    for (int i = 1; i < n; i++) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            j--;
        }
        arr[j + 1] = key;
    }
}`,
    quick: `public static void quickSort(int[] arr, int low, int high) {
    if (low < high) {
        int pivot = partition(arr, low, high);
        quickSort(arr, low, pivot - 1);
        quickSort(arr, pivot + 1, high);
    }
}

private static int partition(int[] arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;
    for (int j = low; j < high; j++) {
        if (arr[j] < pivot) {
            i++;
            int temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
    }
    int temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    return i + 1;
}`,
    merge: `public static void mergeSort(int[] arr, int left, int right) {
    if (left < right) {
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }
}

private static void merge(int[] arr, int left,
                          int mid, int right) {
    int n1 = mid - left + 1;
    int n2 = right - mid;

    int[] L = new int[n1];
    int[] R = new int[n2];

    for (int i = 0; i < n1; i++)
        L[i] = arr[left + i];
    for (int j = 0; j < n2; j++)
        R[j] = arr[mid + 1 + j];

    int i = 0, j = 0, k = left;
    while (i < n1 && j < n2) {
        if (L[i] <= R[j]) {
            arr[k++] = L[i++];
        } else {
            arr[k++] = R[j++];
        }
    }

    while (i < n1) arr[k++] = L[i++];
    while (j < n2) arr[k++] = R[j++];
}`
  },
  python: {
    bubble: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                # Swap elements
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr`,
    selection: `def selection_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        min_index = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_index]:
                min_index = j
        # Swap minimum with current position
        arr[i], arr[min_index] = arr[min_index], arr[i]
    return arr`,
    insertion: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
    quick: `def quick_sort(arr, low=0, high=None):
    if high is None:
        high = len(arr) - 1

    if low < high:
        pivot = partition(arr, low, high)
        quick_sort(arr, low, pivot - 1)
        quick_sort(arr, pivot + 1, high)
    return arr

def partition(arr, low, high):
    pivot = arr[high]
    i = low - 1
    for j in range(low, high):
        if arr[j] < pivot:
            i += 1
            arr[i], arr[j] = arr[j], arr[i]
    arr[i + 1], arr[high] = arr[high], arr[i + 1]
    return i + 1`,
    merge: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr

    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])

    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0

    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1

    result.extend(left[i:])
    result.extend(right[j:])
    return result`
  }
};

const timeComplexity = {
  bubble: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  selection: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  insertion: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
  quick: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)' },
  merge: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' }
};

function generateSteps(array: number[], algorithm: SortingAlgorithm): Step[] {
  const steps: Step[] = [];
  const arr = [...array];

  if (algorithm === 'bubble') {
    steps.push({ array: [...arr], description: 'Initial array' });
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          description: `Comparing ${arr[j]} and ${arr[j + 1]}`
        });
        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          steps.push({
            array: [...arr],
            swapping: [j, j + 1],
            description: `Swapped ${arr[j + 1]} and ${arr[j]}`
          });
        }
      }
      steps.push({
        array: [...arr],
        sorted: Array.from({ length: i + 1 }, (_, idx) => arr.length - 1 - idx),
        description: `Element ${arr[arr.length - 1 - i]} in final position`
      });
    }
  } else if (algorithm === 'selection') {
    steps.push({ array: [...arr], description: 'Initial array' });
    for (let i = 0; i < arr.length - 1; i++) {
      let minIndex = i;
      steps.push({
        array: [...arr],
        current: i,
        description: `Finding minimum from index ${i}`
      });
      for (let j = i + 1; j < arr.length; j++) {
        steps.push({
          array: [...arr],
          comparing: [minIndex, j],
          current: i,
          description: `Comparing ${arr[minIndex]} with ${arr[j]}`
        });
        if (arr[j] < arr[minIndex]) {
          minIndex = j;
        }
      }
      if (minIndex !== i) {
        [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
        steps.push({
          array: [...arr],
          swapping: [i, minIndex],
          description: `Swapped minimum ${arr[i]} to position ${i}`
        });
      }
      steps.push({
        array: [...arr],
        sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
        description: `Element ${arr[i]} in final position`
      });
    }
  } else if (algorithm === 'insertion') {
    steps.push({ array: [...arr], description: 'Initial array' });
    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      steps.push({
        array: [...arr],
        current: i,
        description: `Inserting ${key} into sorted portion`
      });
      while (j >= 0 && arr[j] > key) {
        steps.push({
          array: [...arr],
          comparing: [j, j + 1],
          description: `Comparing ${arr[j]} > ${key}, shifting right`
        });
        arr[j + 1] = arr[j];
        j--;
        steps.push({
          array: [...arr],
          description: `Shifted elements right`
        });
      }
      arr[j + 1] = key;
      steps.push({
        array: [...arr],
        sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
        description: `Inserted ${key} at position ${j + 1}`
      });
    }
  } else if (algorithm === 'quick') {
    const quickSortSteps = (low: number, high: number) => {
      if (low < high) {
        const pivot = partition(low, high);
        quickSortSteps(low, pivot - 1);
        quickSortSteps(pivot + 1, high);
      }
    };

    const partition = (low: number, high: number) => {
      const pivot = arr[high];
      steps.push({
        array: [...arr],
        current: high,
        description: `Pivot: ${pivot} at index ${high}`
      });
      let i = low - 1;
      for (let j = low; j < high; j++) {
        steps.push({
          array: [...arr],
          comparing: [j, high],
          description: `Comparing ${arr[j]} with pivot ${pivot}`
        });
        if (arr[j] < pivot) {
          i++;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          steps.push({
            array: [...arr],
            swapping: [i, j],
            description: `Swapped ${arr[i]} and ${arr[j]}`
          });
        }
      }
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      steps.push({
        array: [...arr],
        swapping: [i + 1, high],
        description: `Placed pivot ${pivot} at position ${i + 1}`
      });
      return i + 1;
    };

    steps.push({ array: [...arr], description: 'Initial array' });
    quickSortSteps(0, arr.length - 1);
  } else if (algorithm === 'merge') {
    const mergeSortSteps = (start: number, end: number) => {
      if (end - start <= 1) return;
      const mid = Math.floor((start + end) / 2);
      steps.push({
        array: [...arr],
        description: `Dividing array from ${start} to ${end}`
      });
      mergeSortSteps(start, mid);
      mergeSortSteps(mid, end);
      mergeSteps(start, mid, end);
    };

    const mergeSteps = (start: number, mid: number, end: number) => {
      const left = arr.slice(start, mid);
      const right = arr.slice(mid, end);
      let i = 0, j = 0, k = start;

      steps.push({
        array: [...arr],
        description: `Merging ${left} and ${right}`
      });

      while (i < left.length && j < right.length) {
        if (left[i] <= right[j]) {
          arr[k] = left[i];
          i++;
        } else {
          arr[k] = right[j];
          j++;
        }
        steps.push({
          array: [...arr],
          comparing: [k],
          description: `Merged element ${arr[k]} at position ${k}`
        });
        k++;
      }

      while (i < left.length) {
        arr[k] = left[i];
        steps.push({
          array: [...arr],
          description: `Copying remaining left element ${arr[k]}`
        });
        i++;
        k++;
      }

      while (j < right.length) {
        arr[k] = right[j];
        steps.push({
          array: [...arr],
          description: `Copying remaining right element ${arr[k]}`
        });
        j++;
        k++;
      }
    };

    steps.push({ array: [...arr], description: 'Initial array' });
    mergeSortSteps(0, arr.length);
  }

  steps.push({
    array: [...arr],
    sorted: Array.from({ length: arr.length }, (_, idx) => idx),
    description: 'Array sorted!'
  });

  return steps;
}

export default function SortingVisualizer() {
  const [algorithm, setAlgorithm] = useState<SortingAlgorithm>('bubble');
  const [arraySize, setArraySize] = useState(10);
  const [array, setArray] = useState<number[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const [customInput, setCustomInput] = useState('');
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>('java');

  useEffect(() => {
    generateNewArray();
  }, [arraySize]);

  useEffect(() => {
    if (array.length > 0) {
      const newSteps = generateSteps(array, algorithm);
      setSteps(newSteps);
      setCurrentStep(0);
      setIsPlaying(false);
    }
  }, [array, algorithm]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentStep < steps.length - 1) {
      interval = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, steps.length, speed]);

  const generateNewArray = () => {
    const newArray = Array.from({ length: arraySize }, () => Math.floor(Math.random() * 100) + 1);
    setArray(newArray);
  };

  const handleCustomArray = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;

    const numbers = trimmed
      .split(',')
      .map(s => parseInt(s.trim()))
      .filter(n => !isNaN(n) && n > 0);

    if (numbers.length > 0) {
      setArray(numbers);
      setCustomInput('');
    }
  };

  const reset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const currentStepData = steps[currentStep] || { array: [], description: '' };
  const maxValue = Math.max(...array, 1);

  const getBarColor = (index: number) => {
    if (currentStepData.sorted?.includes(index)) return 'bg-green-500';
    if (currentStepData.swapping?.includes(index)) return 'bg-red-500';
    if (currentStepData.comparing?.includes(index)) return 'bg-yellow-500';
    if (currentStepData.current === index) return 'bg-blue-500';
    return 'bg-purple-500';
  };

  return (
    <div className="w-full h-full p-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <h1 className="mb-6 text-center text-gray-800">Sorting Algorithm Visualizer</h1>

        {/* Algorithm Selection */}
        <div className="mb-6 flex flex-wrap gap-3 justify-center">
          {(['bubble', 'selection', 'insertion', 'quick', 'merge'] as const).map(algo => (
            <button
              key={algo}
              onClick={() => setAlgorithm(algo)}
              className={`px-6 py-2 rounded-lg transition-colors ${
                algorithm === algo
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              {algo.charAt(0).toUpperCase() + algo.slice(1)} Sort
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Visualization Area */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-lg p-6">
            <div className="mb-4">
              <h2 className="mb-2 text-gray-700">Array Visualization</h2>
              <p className="text-sm text-gray-600">{currentStepData.description}</p>
            </div>

            {/* Bars */}
            <div className="h-64 flex items-end justify-center gap-1 mb-6 bg-gray-50 rounded p-4">
              {currentStepData.array.map((value, index) => (
                <motion.div
                  key={index}
                  className={`flex-1 ${getBarColor(index)} rounded-t transition-all duration-300 flex items-end justify-center`}
                  style={{ height: `${(value / maxValue) * 100}%` }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="text-xs text-white pb-1">{value}</span>
                </motion.div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mb-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-500 rounded"></div>
                <span>Unsorted</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                <span>Comparing</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span>Swapping</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span>Current</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span>Sorted</span>
              </div>
            </div>

            {/* Controls */}
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  onClick={() => setCurrentStep(0)}
                  disabled={currentStep === 0}
                  className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <SkipBack size={24} />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                <button
                  onClick={() => setCurrentStep(steps.length - 1)}
                  disabled={currentStep === steps.length - 1}
                  className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <SkipForward size={24} />
                </button>
                <button
                  onClick={nextStep}
                  disabled={currentStep === steps.length - 1}
                  className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={24} />
                </button>
                <button
                  onClick={reset}
                  className="p-2 bg-gray-200 rounded-lg hover:bg-gray-300 ml-4"
                >
                  <RotateCcw size={24} />
                </button>
              </div>

              <div className="text-center text-sm text-gray-600">
                Step {currentStep + 1} of {steps.length}
              </div>

              {/* Speed Control */}
              <div className="space-y-2">
                <label className="block text-sm text-gray-700">
                  Animation Speed: {speed}ms
                </label>
                <input
                  type="range"
                  min="100"
                  max="2000"
                  step="100"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Array Size Control */}
              <div className="space-y-2">
                <label className="block text-sm text-gray-700">
                  Array Size: {arraySize}
                </label>
                <input
                  type="range"
                  min="5"
                  max="20"
                  value={arraySize}
                  onChange={(e) => setArraySize(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <button
                onClick={generateNewArray}
                className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Generate Random Array
              </button>

              {/* Custom Array Input */}
              <div className="space-y-2">
                <label className="block text-sm text-gray-700">
                  Or Enter Custom Array (comma-separated):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleCustomArray()}
                    placeholder="e.g., 64, 34, 25, 12, 22, 11, 90"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    onClick={handleCustomArray}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 whitespace-nowrap"
                  >
                    Set Array
                  </button>
                </div>
                <p className="text-xs text-gray-500">
                  Enter numbers separated by commas (only positive integers)
                </p>
              </div>
            </div>
          </div>

          {/* Code and Complexity Display */}
          <div className="space-y-6">
            {/* Time Complexity */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="mb-4 text-gray-700">Time Complexity</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Best:</span>
                  <span className="text-green-600">{timeComplexity[algorithm].best}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Average:</span>
                  <span className="text-yellow-600">{timeComplexity[algorithm].average}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Worst:</span>
                  <span className="text-red-600">{timeComplexity[algorithm].worst}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Space:</span>
                  <span className="text-blue-600">{timeComplexity[algorithm].space}</span>
                </div>
              </div>
            </div>

            {/* Code Display */}
            <div className="bg-gray-900 rounded-lg shadow-lg p-6 overflow-auto max-h-96">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-white">Implementation</h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCodeLanguage('java')}
                    className={`px-3 py-1 text-sm rounded transition-colors ${
                      codeLanguage === 'java'
                        ? 'bg-orange-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    Java
                  </button>
                  <button
                    onClick={() => setCodeLanguage('python')}
                    className={`px-3 py-1 text-sm rounded transition-colors ${
                      codeLanguage === 'python'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    Python
                  </button>
                </div>
              </div>
              <pre className="text-sm text-green-400">
                <code>{algorithmCode[codeLanguage][algorithm]}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
