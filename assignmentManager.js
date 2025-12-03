// Assignment Class 
class Assignment {
  #grade; // private

  constructor(assignmentName) {
    this.assignmentName = assignmentName;
    this.status = "not assigned";
    this.#grade = null;
  }
  //over 50 is pass, else fail
  setGrade(grade) {
    this.#grade = grade;
    if (grade > 50) {
      this.status = "pass";
    } else {
      this.status = "fail";
    }
  }

//getter
  getNumericGrade() {
    return this.#grade;
  }
}

// Observer Class 
class Observer {
  notify(studentName, assignmentName, status) {
    let message;


    switch (status) {
      case "released":
        message = `${studentName}, ${assignmentName} has been released.`;
        break;
      case "working":
        message = `${studentName} is working on ${assignmentName}.`;
        break;
      case "submitted":
        message = `${studentName} has submitted ${assignmentName}.`;
        break;
      case "pass":
        message = `${studentName} has passed ${assignmentName}`;
        break;
      case "fail":
        message = `${studentName} has failed ${assignmentName}`;
        break;
      case "final reminder":
        message = `${studentName}, final reminder for ${assignmentName}.`;
        break;
      default:
        message = `${studentName}, ${assignmentName} is now ${status}.`;
        break;
    }

    console.log(`Observer → ${message}`);
  }
}

//Student Class 
class Student {
    //constuctor method
  constructor(fullName, email, observer) {
    this.fullName = fullName;
    this.email = email;
    this.assignmentStatuses = []; // array of Assignment objects
    this.overallGrade = null;
    this._observer = observer;
  }

  setFullName(name) {
    this.fullName = name;
  }

  setEmail(email) {
    this.email = email;
  }

  _findAssignment(assignmentName) {
    return this.assignmentStatuses.find(
      (a) => a.assignmentName === assignmentName
    );
  }

  _notifyStatus(assignment) {
    if (this._observer) {
      this._observer.notify(
        this.fullName,
        assignment.assignmentName,
        assignment.status
      );
    }
  }

  updateAssignmentStatus(assignmentName, grade) {
    let assignment = this._findAssignment(assignmentName);

    if (!assignment) {
      assignment = new Assignment(assignmentName);
      assignment.status = "released";
      this.assignmentStatuses.push(assignment);
      this._notifyStatus(assignment);
    }

    if (typeof grade === "number") {
      assignment.setGrade(grade);
      this._notifyStatus(assignment);
    }
  }

  getAssignmentStatus(assignmentName) {
    const assignment = this._findAssignment(assignmentName);
    if (!assignment) {
      return "Hasn't been assigned";
    }
    //set status
    if (assignment.status === "pass") return "Pass";
    if (assignment.status === "fail") return "Fail";

    return assignment.status;
  }
  //status "working", auto-submit after 500ms
  startWorking(assignmentName) {
    let assignment = this._findAssignment(assignmentName);
    if (!assignment) {
      assignment = new Assignment(assignmentName);
      this.assignmentStatuses.push(assignment);
    }

    assignment.status = "working";
    this._notifyStatus(assignment);

    setTimeout(() => {
      this.submitAssignment(assignmentName);
    }, 500);
  }
  //"submitted", then grade after 500ms
  submitAssignment(assignmentName) {
    let assignment = this._findAssignment(assignmentName);
    if (!assignment) {
      assignment = new Assignment(assignmentName);
      this.assignmentStatuses.push(assignment);
    }

    if (
      assignment.status === "submitted" ||
      assignment.status === "pass" ||
      assignment.status === "fail"
    ) {
      return;
    }

    assignment.status = "submitted";
    this._notifyStatus(assignment);

    setTimeout(() => {
      const randomGrade = Math.floor(Math.random() * 101); // 0–100 randomized
      assignment.setGrade(randomGrade);
      this._notifyStatus(assignment);
    }, 500);
  }

  _handleReminder(assignmentName) {
    let assignment = this._findAssignment(assignmentName);
    if (!assignment) {
      assignment = new Assignment(assignmentName);
      assignment.status = "released";
      this.assignmentStatuses.push(assignment);
      this._notifyStatus(assignment);
    }

    assignment.status = "final reminder";
    this._notifyStatus(assignment);

    this.submitAssignment(assignmentName);
  }

  getGrade() {
    const grades = this.assignmentStatuses
      .map((a) => a.getNumericGrade())
      .filter((g) => typeof g === "number");

    if (grades.length === 0) {
      this.overallGrade = null;
      return null;
    }

    const sum = grades.reduce((acc, g) => acc + g, 0);
    const avg = sum / grades.length;
    this.overallGrade = avg;
    return avg;
  }
}

//ClassList
class ClassList {
  constructor(observer) {
    this.students = [];
    this.observer = observer;
  }
  // add a new student
  addStudent(student) {
    this.students.push(student);
    console.log(`${student.fullName} has been added to the classlist.`);
  }
  //remove a student
  removeStudent(fullName) {
    this.students = this.students.filter((s) => s.fullName !== fullName);
  }
  //find student by their full mame
  findStudentByName(fullName) {
    return this.students.find((s) => s.fullName === fullName) || null;
  }
  // take an assignment name and return a list of student names who have not submitted
  findOutstandingAssignments(assignmentName) {
    const outstanding = [];
    let anySubmitted = false;

    for (const student of this.students) {
      const assignment = student._findAssignment
        ? student._findAssignment(assignmentName)
        : null;

      if (
        assignment &&
        ["submitted", "pass", "fail"].includes(assignment.status)
      ) {
        anySubmitted = true;
      } else {
        outstanding.push(student.fullName);
      }
    }

    if (!anySubmitted) {
      const fallback = [];

      for (const student of this.students) {
        const hasReleasedNotSubmitted = student.assignmentStatuses.some(
          (a) => a.status === "released"
        );
        if (hasReleasedNotSubmitted) {
          fallback.push(student.fullName);
        }
      }

      return fallback;
    }

    return outstanding;
  }
    //release assignments in parallel using JavaScript's asynchronous capabilities
  releaseAssignmentsParallel(assignmentNames) {
    const tasks = [];

    for (const student of this.students) {
      for (const name of assignmentNames) {
        tasks.push(
          new Promise((resolve) => {
            setTimeout(() => {
              student.updateAssignmentStatus(name);
              resolve();
            }, 0);
          })
        );
      }
    }

    return Promise.all(tasks);
  }
  //notifies all students who have not yet completed the assignment
  sendReminder(assignmentName) {
    for (const student of this.students) {
      const assignment = student._findAssignment
        ? student._findAssignment(assignmentName)
        : null;

      const completed =
        assignment &&
        ["submitted", "pass", "fail"].includes(assignment.status);

      if (!completed) {
        student._handleReminder(assignmentName);
      }
    }
  }
}


//example usage
if (typeof require !== "undefined" && require.main === module) {
  const observer = new Observer();
  const classList = new ClassList(observer);

  const s1 = new Student("Alice Smith", "alice@example.com", observer);
  const s2 = new Student("Bob Jones", "bob@example.com", observer);

  classList.addStudent(s1);
  classList.addStudent(s2);

  // example from the spec
  classList.releaseAssignmentsParallel(["A1", "A2"]).then(() => {
    s1.startWorking("A1");
    s2.startWorking("A2");

    setTimeout(() => classList.sendReminder("A1"), 200);
  });
}
