import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';           // ← Added

@Injectable({
  providedIn: 'root'
})
export class DataService {

  private registeredUsers = [
    { name: 'Demo User', email: 'demo@example.test', password: 'TodoDemo2027!' },
    { name: 'Demo Teammate', email: 'teammate@example.test', password: 'TodoDemo2027!' }
  ];

  private currentUser: any = null;

  constructor() { 
    if (!localStorage.getItem('distributed-todo:allTasks')) {
      localStorage.setItem('distributed-todo:allTasks', JSON.stringify([]));
    }
  }

  // ====================== AUTH METHODS ======================

  addUser(user: any): Observable<any> {
    // Check if email already exists
    if (this.isUserRegistered(user.email)) {
      return of({ success: false, message: 'Email already registered' });
    }

    // Add the new user
    this.registeredUsers.push({
      name: `${user.firstName} ${user.secondName}`,
      email: user.email,
      password: user.password
    });

    return of({ 
      success: true, 
      message: 'User registered successfully',
      user 
    });
  }

  isUserRegistered(email: string): boolean {
    return this.registeredUsers.some(user => 
      user.email.toLowerCase() === email.toLowerCase()
    );
  }

  validateCredentials(email: string, pass: string): boolean {
    return this.registeredUsers.some(user => 
      user.email.toLowerCase() === email.toLowerCase() && user.password === pass
    );
  }

  getUserByEmail(email: string) {
    return this.registeredUsers.find(user => 
      user.email.toLowerCase() === email.toLowerCase()
    );
  }

  setCurrentUser(user: any) {
    this.currentUser = { name: user.name, email: user.email };
    localStorage.setItem('distributed-todo:currentUser', JSON.stringify(this.currentUser));
  }

  getCurrentUser() {
    if (!this.currentUser) {
      const userStr = localStorage.getItem('distributed-todo:currentUser');
      if (userStr) {
        this.currentUser = JSON.parse(userStr);
      }
    }
    return this.currentUser;
  }

  // ====================== TASK METHODS ======================

  getAllTasks(): any[] {
    const tasks = localStorage.getItem('distributed-todo:allTasks');
    return tasks ? JSON.parse(tasks) : [];
  }

  saveAllTasks(tasks: any[]) {
    localStorage.setItem('distributed-todo:allTasks', JSON.stringify(tasks));
  }

  getVisibleTasksForUser(email: string): any[] {
    const allTasks = this.getAllTasks();
    return allTasks.filter(task => 
      task.owner === email || (task.sharedWith && task.sharedWith.includes(email))
    );
  }

  addTask(task: any) {
    const allTasks = this.getAllTasks();
    allTasks.push(task);
    this.saveAllTasks(allTasks);
    return task;
  }

  shareTask(taskId: number, friendEmail: string): boolean {
    const allTasks = this.getAllTasks();
    const task = allTasks.find(t => t.id === taskId);
    
    if (task && friendEmail && !task.sharedWith?.includes(friendEmail)) {
      if (!task.sharedWith) task.sharedWith = [];
      task.sharedWith.push(friendEmail);
      this.saveAllTasks(allTasks);
      return true;
    }
    return false;
  }

  updateTaskStatus(taskId: number, newStatus: string) {
    const allTasks = this.getAllTasks();
    const task = allTasks.find(t => t.id === taskId);
    if (task) {
      task.status = newStatus;
      this.saveAllTasks(allTasks);
    }
  }

  deleteTask(taskId: number) {
    let allTasks = this.getAllTasks();
    allTasks = allTasks.filter(t => t.id !== taskId);
    this.saveAllTasks(allTasks);
  }
}