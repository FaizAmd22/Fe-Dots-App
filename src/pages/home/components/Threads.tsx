/* eslint-disable react-hooks/exhaustive-deps */
import { Stack, Box, Spinner, Center, Button } from "@chakra-ui/react";
import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { LoadingThread } from "../../../component/LoadingCard";
import ThreadCard from "../../../component/ThreadCard";
import { useThreadsHooks } from "../../../hooks/threads";
import { IThreads } from "../../../interfaces/ThreadInterface";
import { selectThread } from "../../../slices/threadSlice";

const LIMIT_PER_PAGE = 2;
const LOAD_MORE_THRESHOLD = 200;

const Threads = () => {
  const { fetchThread, fetchThreadAuth } = useThreadsHooks();
  const token = sessionStorage.getItem("token");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const loadingMoreRef = useRef<boolean>(false);
  const pageRef = useRef<number>(1);
  const hasMoreRef = useRef<boolean>(true);
  const loopingLoading = [1, 2, 3, 4];
  const datas = useSelector(selectThread);

  hasMoreRef.current = hasMore;
  pageRef.current = page;

  const loadFirstPage = async () => {
    setIsLoading(true);
    try {
      const result = token
        ? await fetchThreadAuth(LIMIT_PER_PAGE, 1)
        : await fetchThread(LIMIT_PER_PAGE, 1);

      if (result && result.pagination) {
        setHasMore(result.pagination.hasMore);
        setPage(1);
      }
    } catch (error) {
      console.error("Error fetching initial threads:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFirstPage();
  }, [token]);

  const loadMore = async () => {
    if (loadingMoreRef.current || !hasMoreRef.current) return;

    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    const nextPage = pageRef.current + 1;

    try {
      const result = token
        ? await fetchThreadAuth(LIMIT_PER_PAGE, nextPage)
        : await fetchThread(LIMIT_PER_PAGE, nextPage);

      if (result && result.pagination) {
        setHasMore(result.pagination.hasMore);
        setPage(nextPage);
      }
    } catch (error) {
      console.error("Error loading more threads:", error);
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  };

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const list = event.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight < LOAD_MORE_THRESHOLD) {
      loadMore();
    }
  };

  return (
    // Mengisi sisa tinggi halaman di bawah form post, apa pun ukuran layarnya.
    <Stack
      flex="1"
      minH="0"
      paddingRight={2}
      mt={{ base: "2", md: "5" }}
      overflowY="auto"
      onScroll={handleScroll}
      sx={{
        "&::-webkit-scrollbar": {
          width: "6px",
          backgroundColor: `none`,
        },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: `green.500`,
          borderRadius: "3px",
        },
      }}
    >
      {isLoading ? (
        <Stack
          gap="10"
          w="100%"
          m="auto"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          {loopingLoading.map((_, index: number) => {
            return <LoadingThread key={index} />;
          })}
        </Stack>
      ) : (
        <>
          {datas.map((thread: IThreads) => {
            return <ThreadCard key={thread.id} thread={thread} />;
          })}

          {hasMore && (
            <Center py="4">
              {isLoadingMore ? (
                <Spinner color="green.500" />
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  color="gray.500"
                  _hover={{ color: "app.text", bg: "app.hover" }}
                  onClick={loadMore}
                >
                  Load more
                </Button>
              )}
            </Center>
          )}

          {!hasMore && datas.length > 0 && (
            <Box fontSize="sm" color="gray.500" textAlign="center" py="4">
              No more threads
            </Box>
          )}
        </>
      )}
    </Stack>
  );
};

export default Threads;
