import { useCallback } from "react"
import { useDispatch } from "react-redux"
import { API } from "../libs/axios"
import { addThread, appendThread } from "../slices/threadSlice"

interface PaginatedResponse {
    data: any[];
    pagination: {
        page: number;
        limit: number;
        hasMore: boolean;
    };
}

export const useThreadsHooks = () => {
    const token = sessionStorage.getItem('token')
    const dispatch = useDispatch()

    const fetchThread = useCallback(async (limit = 10, page = 1): Promise<PaginatedResponse | null> => {
        try {
            const response = await API.get("/thread", {
                params: { limit, page }
            })
            console.log("response di hooks :", response);
            const result = response.data as PaginatedResponse;

            if (page === 1) {
                dispatch(addThread(result.data));
            } else {
                dispatch(appendThread(result.data));
            }
            return result;
        } catch (error) {
            console.error("Error fetching data:", error);
            return null;
        }
    }, [dispatch])

    const fetchThreadAuth = useCallback(async (limit = 10, page = 1): Promise<PaginatedResponse | null> => {
        try {
            const response = await API.get(`/threads`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                params: { limit, page }
            })
            console.log("response di hooks :", response.data.data);
            const result = response.data as PaginatedResponse;

            if (page === 1) {
                dispatch(addThread(result.data));
            } else {
                dispatch(appendThread(result.data));
            }
            return result;
        } catch (error) {
            console.error("Error fetching data:", error);
            return null;
        }
    }, [dispatch, token])

    return {
        fetchThread,
        fetchThreadAuth
    }
}