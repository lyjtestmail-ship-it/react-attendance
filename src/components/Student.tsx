// C:\project\react\reducer\src\components\Student.tsx
// student 컴포넌트
import { memo, useState, type Dispatch } from 'react';
import { ACTION_TYPES } from '../constants/ActionTypes';
import type { StudentType, StudentAction } from '../types/Students';
import studentValidation from  "../utils/studentValidation";


// 학생들 정보에 dispatch , today 정보
interface StudentProps extends StudentType {
    dispatch: Dispatch<StudentAction>;
    today:string;
    onUpdateStudent: (id: number, name: string) => boolean;   
}


// 학생들 정보에 dispatch , today 정보
function Student({ id, name, attendance, dispatch , today , onUpdateStudent }: StudentProps) {
    const isHere = attendance[today];

    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(name);

    const handleDelete = () => {
        dispatch({
            type: ACTION_TYPES.DELETE_STUDENT,
            payload: { id }
        });
    }

    const handleMarkAttendance = () => {
        dispatch({
            type: ACTION_TYPES.MARK_STUDENT,
            payload: { id ,  today }
        });
    }

    const handleEdit = () => {
        setEditName(name);
        setIsEditing(true);
    }

    const handleCancel = () => {
        setEditName(name);
        setIsEditing(false);   
    }

    const handleSave = () =>{
        const trimEditName = studentValidation(editName)

        if (typeof trimEditName !== 'string' )
        {
            alert('학생 이름을 입력해 주세요.');
            return;
        }

        const result = onUpdateStudent(id, trimEditName);

        if (!result) return;

        setIsEditing(false);
    }

    return (
        <div className="student-item">
            {isEditing ? (
                <>
                    <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                    />
                    <button
                        onClick= {handleSave}
                    >
                        수정
                    </button>
                    <button 
                        onClick = {handleCancel}
                    >
                        취소
                    </button>
                </>
            ) : (
                <>
                    <span className="student-name">{name}</span>

                    <button onClick= {handleEdit} 
                    >
                        수정
                    </button>
                </>
            )}

            <div className="student-buttons">
                <button
                    className={
                        isHere === true
                            ? 'attendance-button'
                            : isHere === false
                                ? 'absence-button'
                                : 'unknown-button'
                    }
                    onClick = {handleMarkAttendance}
                >
                    {isHere === true
                            ? '출석'
                            : isHere === false
                                ? '결석'
                                : '미확인'
                    }
                </button>

                <button
                    className="delete-button"
                    onClick={handleDelete}
                >
                    삭제
                </button>
            </div>
        </div>
    );
}

export default memo(Student);
