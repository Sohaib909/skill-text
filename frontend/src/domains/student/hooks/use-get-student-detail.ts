import * as React from 'react';
import { studentFormInitialState } from '../reducer/student-form-reducer';
import { GetStudentDetailProps } from '../types';
import { useLazyGetStudentDetailQuery } from '../api/student-api';

const initialState: GetStudentDetailProps = { ...studentFormInitialState, id: 0, reporterName: '' };
export const useGetStudentDetail = (id: string | undefined) => {
  const [student, setStudent] = React.useState(initialState);

  const [getStudentDetail] = useLazyGetStudentDetailQuery();

  const fetchStudentDetail = React.useCallback(async () => {
    try {
      const result = await getStudentDetail(id, false).unwrap();
      if (result) {
        setStudent(result);
      }
    } catch (error) {
      console.log(error);
    }
  }, [id, getStudentDetail]);

  React.useEffect(() => {
    fetchStudentDetail();
  }, [fetchStudentDetail]);

  return { student, refetchStudent: fetchStudentDetail };
};
