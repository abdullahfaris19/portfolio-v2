import usePublicContent from './usePublicContent'

function useProjectPublicContent(
  resource,
  params = {}
) {
  const query = usePublicContent(
    resource,
    params
  )

  const data = query.data

  const error = query.error || null

  const loading =
    query.loading ??
    query.isLoading ??
    (
      query.status === 'loading' ||
      (!error && data == null)
    )

  return {
    data,
    loading,
    error,

    reload:
      query.reload ||
      query.refresh ||
      query.retry,
  }
}

export default useProjectPublicContent