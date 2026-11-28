// C:\project\react\reducer\src\App.tsx
import { useReducer, useState, useEffect, useMemo, useCallback } from "react";
import Dashboard from "./components/Dashboard";
import "./App.css";
import { loadStudentData, saveStudentData } from "./utils/studentStorage"
import { getStudentStatistics } from "./utils/studentStatistics"
import { getToday } from "./utils/date";
import StudentList from "./components/StudentList";
import StudentForm from "./components/StudentForm";
import studentReducer from "./reducers/studentReducer";
import { ACTION_TYPES } from "./constants/ActionTypes";

// App 컴포넌트
function App() {
    const [today] = useState(() => getToday());
    
    const [search, setSearch] = useState('');

    const [studentInfo, dispatch] = useReducer(
        studentReducer,
        today,
        loadStudentData
    );

    const [selectedDate, setSelectedDate] = useState(today);

    const isDuplicateStudentName = useCallback((
        name: string,
        excludeId?: number
    ): boolean => {
        return studentInfo.students.some(
            student =>
                student.id !== excludeId &&
                student.name.trim() === name
        );
    }, [studentInfo.students]);

    // 학생 이름 수정 처리
    const handleUpdateStudent = useCallback((
        id: number,
        name: string
    ): boolean => {

        const isDuplicate = isDuplicateStudentName(name, id);

        if (isDuplicate) {
            alert('학생 이름이 중복되었습니다.');
            return false;
        }

        dispatch({
            type: ACTION_TYPES.UPDATE_STUDENT,
            payload: { id, name }
        }); 

        return true;
    }, [isDuplicateStudentName]);

    // StudentForm 이름 중복 체크
    const handleCheckDuplicate = useCallback((
        name: string
    ): boolean => {

        const isDuplicate = isDuplicateStudentName(name);

        if (isDuplicate) {
            alert('학생 이름이 중복되었습니다.');
            return false;
        }

        return true;
    }, [isDuplicateStudentName]);

  
    useEffect(() => {
        saveStudentData(studentInfo.students);
    }, [studentInfo.students]);

    
    const {
        totalCount,
        attendanceCount,
        absenceCount,
        unmarkedCount
    } = getStudentStatistics(
        studentInfo.students,
        selectedDate
    );

    const normalizedSearch = search.trim().toLowerCase();

    const filteredStudents = useMemo(() => {
        return studentInfo.students.filter(
            student => student.name.toLowerCase().includes(normalizedSearch)
        );
    }, [studentInfo.students, normalizedSearch]);
    
    return (
        <div className="app">

            <h2>학생 출석부</h2>
            <input 
                type="date"
                value={selectedDate}
                onChange={(e) => {
                    if (e.target.value) {
                        setSelectedDate(e.target.value);
                    }
                }}
            />
            
            <p className="subtitle">
                우리 반 출석 현황을 관리해 보세요.
            </p>

            {/* 출석 통계 */}
            <Dashboard
                totalCount={totalCount}
                attendanceCount={attendanceCount}
                absenceCount={absenceCount}
                unmarkedCount={unmarkedCount}
            />

            {/* 학생 추가 */}
            <StudentForm
                dispatch={dispatch}
                today={selectedDate}
                onCheckDuplicate={handleCheckDuplicate}
            />

            {/* 학생 검색 */}
            <div className="search-area">

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="학생 이름 검색"
                />
            </div>

            {/* 학생 목록 */}
            <StudentList
                students={filteredStudents}
                dispatch={dispatch}
                today={selectedDate}
                totalCount={totalCount}
                onUpdateStudent={handleUpdateStudent}
            />
        </div>
    );
}
 
// Git 변경 감지 테스트
// 두 번째 변경 테스트
// master 브랜치에서 수정한 내용
// feature/student-edit 브랜치 테스트1
// A developer: collaboration practice
// A developer: pull practice
export default App;
