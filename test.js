class TaskScheduler {
    constructor() {
        this.tasks = [];
        this.isRunning = false;
    }

    /**
     * Adds a task to the scheduler and starts the task execution process
     * if it's not already running.
     * @param {Function} task - A function returning a Promise representing the asynchronous task.
     */
    addTask(task) {
        this.tasks.push(task);
        if (!this.isRunning) {
            this.runTasks().catch(err => console.error('Task execution error:', err));
        }
    }

    /**
     * Executes tasks in sequence and ensures that the tasks are executed asynchronously.
     * This function will keep running until all tasks are completed.
     */
    async runTasks() {
        this.isRunning = true;
        while (this.tasks.length > 0) {
            const task = this.tasks.shift();
            try {
                await task();
            } catch (error) {
                // Handle individual task failure without stopping the scheduler
                console.error('Task failed:', error);
            }
        }
        this.isRunning = false;
    }
}

// Example usage
const scheduler = new TaskScheduler();

const task1 = () => new Promise(resolve => setTimeout(() => {
    console.log('Task 1 completed');
    resolve();
}, 1000));

const task2 = () => new Promise(resolve => setTimeout(() => {
    console.log('Task 2 completed');
    resolve();
}, 1500));

scheduler.addTask(task1);
scheduler.addTask(task2);

// Additional task to demonstrate more usage
const task3 = () => new Promise((resolve, reject) => setTimeout(() => {
    console.log('Task 3 failed');
    reject(new Error('Task 3 error'));
}, 1200));

scheduler.addTask(task3);
scheduler.addTask(() => new Promise(resolve => setTimeout(() => {
    console.log('Task 4 completed');
    resolve();
}, 500)));