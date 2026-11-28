// C:\project\react\reducer\src\utils\studentStorage.ts
import type { StudentState, StudentType } from "../types/Students";

interface OldStudentType {
  id: number;
  name: string;
  isHere: boolean;
}

function isOldStudentType(value: unknown): value is OldStudentType {
  if (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "name" in value &&
    "isHere" in value &&
    !("attendance" in value)
  ) {
    if (
      typeof value.id !== "number" ||
      typeof value.name !== "string" ||
      typeof value.isHere !== "boolean" ||
      !Number.isInteger(value.id) ||
      value.name.trim().length === 0
    ) {
      return false;
    }

    return true;
  }

  return false;
}

function isValidDate(date: string): boolean {
  const regex = /^\d{4}-\d{2}-\d{2}$/;

  if (!regex.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return false;
  }

  const parsedDate = new Date(0);
  parsedDate.setFullYear(year, month - 1, day);
  parsedDate.setHours(0, 0, 0, 0);

  return (
    parsedDate.getFullYear() === year &&
    parsedDate.getMonth() === month - 1 &&
    parsedDate.getDate() === day
  );
}

function isStudentType(value: unknown): value is StudentType {
  if (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "name" in value &&
    "attendance" in value
  ) {
    if (
      typeof value.id !== "number" ||
      typeof value.name !== "string" ||
      typeof value.attendance !== "object" ||
      value.attendance === null ||
      !Number.isInteger(value.id) ||
      value.name.trim().length === 0 ||
      Array.isArray(value.attendance)
    ) {
      return false;
    }

    const attendanceValues = Object.values(value.attendance);

    const isValidAttendance = attendanceValues.every(
      (item) => typeof item === "boolean",
    );

    if (!isValidAttendance) {
      return false;
    }

    const attendanceKeys = Object.keys(value.attendance);
    const isValidDates = attendanceKeys.every((date) => isValidDate(date));

    if (!isValidDates) {
      return false;
    }

    return true;
  }
  return false;
}

export function loadStudentData(today: string): StudentState {
  //console.log("studentReducer 실행됨")
  let savedData: string | null;

  try {
    savedData = localStorage.getItem("students");

    if (savedData === null) {
      return {
        students: [],
      };
    }
  } catch (error) {
    console.error("학생 데이터를 불러오지 못했습니다.", error);

    return {
      students: [],
    };
  }

  if (savedData) {
    // const students: (StudentType | OldStudentType)[] =
    // JSON.parse(savedData);
    //const students : unknown = JSON.parse(savedData)

    let students: unknown;

    try {
      // JSON.parse(savedData)
      students = JSON.parse(savedData);
    } catch (error) {
      if (error instanceof Error) {
        console.error("학생 데이터 JSON 파싱 실패:", error.message);
      } else {
        console.error(
          "학생 데이터를 불러오는 중 알 수 없는 오류가 발생했습니다.",
        );
      }

      return {
        students: [],
      };
    }

    if (Array.isArray(students)) {
      const validStudents = students.filter(
        (student) => isStudentType(student) || isOldStudentType(student),
      );

      const invalidCount = students.length - validStudents.length;

      if (invalidCount > 0) {
        console.warn(`${invalidCount}명의 잘못된 학생 데이터를 제외했습니다.`);
      }

      // 1. 구버전 학생 변환
      const recoveredStudents = validStudents.map((student) => {
        if (isOldStudentType(student)) {
          return {
            id: student.id,
            name: student.name,
            attendance: {
              [today]: student.isHere,
            },
          };
        }

        return student;
      });
      // 2. 복구된 데이터 저장
      const hasOldStudent = validStudents.some((student) =>
        isOldStudentType(student),
      );

      if (invalidCount > 0 || hasOldStudent) {
        saveStudentData(recoveredStudents);
      }

      // 3. 반환
      return {
        students: recoveredStudents,
      };
    }
  }

  console.error("학생 데이터 형식이 올바르지 않습니다.");

  return {
    students: [],
  };
}

export function saveStudentData(students: StudentType[]): void {
  try {
    localStorage.setItem("students", JSON.stringify(students));
  } catch (error) {
    console.error("학생 데이터를 저장하지 못했습니다.", error);
  }
}
