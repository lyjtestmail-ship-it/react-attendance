// C:\project\react\reducer\src\components\StudentForm.tsx
import type { Dispatch, KeyboardEvent } from "react";
import { memo, useState } from 'react';
import type { StudentAction } from "../types/Students";
import { ACTION_TYPES } from "../constants/ActionTypes";
import studentValidation from  "../utils/studentValidation";

interface StudentFormProps {
    dispatch: Dispatch<StudentAction>;
    today:string;
    onCheckDuplicate: (name: string) => boolean;
}

function StudentForm ({
    dispatch,
    today,
    onCheckDuplicate
} : StudentFormProps) {

    const [name, setName] = useState('');

    const handleAddStudent = () => {
        const trimmedName = studentValidation(name);
        if ( typeof trimmedName !== 'string' ) {
            alert('학생 이름을 입력해 주세요.');
            return;
        }

        const result = onCheckDuplicate(trimmedName);

        if (!result) return;

        dispatch({
            type: ACTION_TYPES.ADD_STUDENT,
            payload: { name: trimmedName, today: today },
        });

        setName('');
    }; 

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleAddStudent();
        }
    };

    return (
        
        <div className="input-area">

                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="학생 이름을 입력하세요"
                />

                <button
                    className="add-button"
                    onClick={handleAddStudent}
                >
                    추가
                </button>

            </div>
    )

}
export default memo(StudentForm)
