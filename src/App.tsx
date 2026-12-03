import { useState, useEffect, type ChangeEvent, type SyntheticEvent } from 'react'
import { DataTable } from 'primereact/datatable'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { Popover } from 'primereact/popover'
import { Card } from 'primereact/card'
import { Badge } from 'primereact/badge'

interface Artwork {
  id: number
  title: string
  place_of_origin: string
  artist_display: string
  inscriptions: string | null
  date_start: number
  date_end: number
}

interface ApiResponse {
  data: Artwork[]
  pagination: {
    total: number
    limit: number
    offset: number
    total_pages: number
    current_page: number
  }
}

const cellStyle = { padding: '0.75rem', borderBottom: '1px solid #e1e8ed', textAlign: 'left' as const }
function App() {
  const [data, setData] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [selectCount, setSelectCount] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  const [overlayOpen, setOverlayOpen] = useState(false)

  const rowsPerPage = 12 // API default

  useEffect(() => {
    fetchData(page)
  }, [page])

  const fetchData = async (pageNum: number) => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`https://api.artic.edu/api/v1/artworks?page=${pageNum}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const result: ApiResponse = await response.json()
      setData(result.data)
      setTotalRecords(result.pagination.total)
    } catch (error) {
      console.error('Error fetching data:', error)
      setError('Failed to load artworks. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const selectionKeys = Object.fromEntries(Array.from(selectedIds, id => [String(id), true]))

  const onSelectionChange = (e: { value: Record<string, boolean> }) => {
    const newIds = new Set(selectedIds)
    data.forEach(item => newIds.delete(item.id))
    Object.keys(e.value).filter(id => e.value[id]).forEach(id => newIds.add(Number(id)))
    setSelectedIds(newIds)
  }

  const onPageChange = (e: { page: number }) => {
    setPage(e.page + 1) // PrimeReact pages are 0-based
  }

  const handleCustomSelect = () => {
    const count = parseInt(selectCount)
    if (!count || count <= 0 || count > data.length) {
      alert(`Please enter a valid number between 1 and ${data.length}`)
      return
    }
    const newIds = new Set(selectedIds)
    data.slice(0, count).forEach(item => newIds.add(item.id))
    setSelectedIds(newIds)
    setOverlayOpen(false)
    setSelectCount('')
  }

  const clearSelection = () => {
    setSelectedIds(new Set())
  }

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
  }

  const inscriptionsTemplate = (rowData: Artwork) => {
    return rowData.inscriptions || 'N/A'
  }

  const themeStyles = {
    backgroundColor: darkMode ? '#1a1a1a' : '#f8f9fa',
    color: darkMode ? '#ffffff' : '#2c3e50',
    minHeight: '100vh',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
    transition: 'all 0.3s ease'
  }

  const cardStyles = {
    backgroundColor: darkMode ? '#2d2d2d' : '#ffffff',
    color: darkMode ? '#ffffff' : '#2c3e50',
    border: darkMode ? '1px solid #444' : '1px solid #e1e8ed'
  }

  return (
    <div style={themeStyles}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Card.Root style={{ ...cardStyles, marginBottom: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ margin: 0, color: darkMode ? '#ffffff' : '#2c3e50' }}>Art Institute of Chicago Artworks</h1>
              <p style={{ margin: '5px 0', color: darkMode ? '#cccccc' : '#7f8c8d' }}>
                Browse and select artworks from our collection
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Button onClick={toggleDarkMode} rounded variant="outlined" title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'} aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                <i className={darkMode ? 'pi pi-sun' : 'pi pi-moon'} />
              </Button>
              <Badge severity="info">{selectedIds.size}</Badge>
              <span>Selected</span>
              {selectedIds.size > 0 && (
                <Button size="small" variant="outlined" severity="danger" onClick={clearSelection}>
                  <i className="pi pi-times" /> Clear Selection
                </Button>
              )}
            </div>
          </div>
        </Card.Root>

        <Card.Root style={cardStyles}>
          <div style={{ marginBottom: '15px', display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Popover.Root open={overlayOpen} onOpenChange={(event: { value?: boolean }) => setOverlayOpen(event.value ?? false)}>
              <Popover.Trigger asChild>
                <Button variant="outlined"><i className="pi pi-plus" /> Custom Select</Button>
              </Popover.Trigger>
              <Popover.Portal><Popover.Positioner>
                <Popover.Popup style={{ width: '300px', backgroundColor: darkMode ? '#2d2d2d' : '#ffffff', color: darkMode ? '#ffffff' : '#2c3e50', border: darkMode ? '1px solid #444' : '1px solid #e1e8ed' }}>
              <div style={{ padding: '15px' }}>
                <h4 style={{ marginTop: 0, color: darkMode ? '#ffffff' : '#2c3e50' }}>Select First N Rows</h4>
                <p style={{ margin: '10px 0', color: darkMode ? '#cccccc' : '#666' }}>
                  Select the first N artworks from the current page (max: {data.length})
                </p>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <InputText
                    id="selectCount"
                    value={selectCount}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setSelectCount(e.target.value)}
                    placeholder="Enter number"
                    type="number"
                    min="1"
                    max={data.length.toString()}
                    style={{ 
                      flex: 1,
                      backgroundColor: darkMode ? '#3d3d3d' : '#ffffff',
                      color: darkMode ? '#ffffff' : '#2c3e50',
                      border: darkMode ? '1px solid #555' : '1px solid #ced4da'
                    }}
                  />
                  <Button onClick={handleCustomSelect}>Select</Button>
                </div>
              </div>
                  </Popover.Popup></Popover.Positioner></Popover.Portal>
            </Popover.Root>
          </div>

          {error && (
            <div style={{ 
              backgroundColor: darkMode ? '#3d1a1a' : '#fee', 
              color: darkMode ? '#ffaaaa' : '#c33', 
              padding: '10px', 
              borderRadius: '4px', 
              marginBottom: '15px',
              border: darkMode ? '1px solid #662222' : '1px solid #fcc'
            }}>
              {error}
              <Button size="small" onClick={() => fetchData(page)} style={{ marginLeft: '10px' }}>
                <i className="pi pi-refresh" /> Retry
              </Button>
            </div>
          )}

          <DataTable.Root
            data={data}
            loading={loading}
            selectionMode="multiple"
            selectionKeys={selectionKeys}
            onSelectionChange={onSelectionChange}
            dataKey="id"
            paginator
            rows={rowsPerPage}
            totalRecords={totalRecords}
            lazy
            page={page - 1}
            onPageChange={onPageChange}
            style={{ fontSize: '14px', backgroundColor: darkMode ? '#2d2d2d' : '#ffffff', color: darkMode ? '#ffffff' : '#2c3e50' }}
          >
            <DataTable.Table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <DataTable.THead>
                <DataTable.THeadRow style={{ fontWeight: 600 }}>
                  <DataTable.THeadCell style={{ ...cellStyle, width: '3rem' }}>
                    <DataTable.Selection>{({ isAllSelected, toggleAll }: { isAllSelected: boolean; toggleAll: (event: SyntheticEvent) => void }) => (
                      <input type="checkbox" checked={isAllSelected} onChange={toggleAll} aria-label="Select all rows on this page" />
                    )}</DataTable.Selection>
                  </DataTable.THeadCell>
                  <DataTable.THeadCell style={cellStyle}>Title</DataTable.THeadCell>
                  <DataTable.THeadCell style={cellStyle}>Place of Origin</DataTable.THeadCell>
                  <DataTable.THeadCell style={cellStyle}>Artist</DataTable.THeadCell>
                  <DataTable.THeadCell style={cellStyle}>Inscriptions</DataTable.THeadCell>
                  <DataTable.THeadCell style={cellStyle}>Date Start</DataTable.THeadCell>
                  <DataTable.THeadCell style={cellStyle}>Date End</DataTable.THeadCell>
                </DataTable.THeadRow>
              </DataTable.THead>
              <DataTable.TBody>
                {({ item }) => {
                  const artwork = item as unknown as Artwork
                  return (
                    <DataTable.Row>
                      <DataTable.Cell style={{ ...cellStyle, width: '3rem' }}>
                        <DataTable.Selection>{({ isSelected, toggle }: { isSelected: boolean; toggle: (event: SyntheticEvent) => void }) => (
                          <input type="checkbox" checked={isSelected} onChange={toggle} aria-label={`Select ${artwork.title}`} />
                        )}</DataTable.Selection>
                      </DataTable.Cell>
                      <DataTable.Cell style={cellStyle}>{artwork.title}</DataTable.Cell>
                      <DataTable.Cell style={cellStyle}>{artwork.place_of_origin}</DataTable.Cell>
                      <DataTable.Cell style={cellStyle}>{artwork.artist_display}</DataTable.Cell>
                      <DataTable.Cell style={cellStyle}>{inscriptionsTemplate(artwork)}</DataTable.Cell>
                      <DataTable.Cell style={cellStyle}>{artwork.date_start}</DataTable.Cell>
                      <DataTable.Cell style={cellStyle}>{artwork.date_end}</DataTable.Cell>
                    </DataTable.Row>
                  )
                }}
              </DataTable.TBody>
            </DataTable.Table>
            <DataTable.Pagination>
              {({ page: currentPage, pageCount, canPrev, canNext, onPageChange: goToPage }: { page: number; pageCount: number; canPrev: boolean; canNext: boolean; onPageChange: (event: SyntheticEvent, page: number) => void }) => (
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
                  <Button size="small" disabled={!canPrev} onClick={(e: SyntheticEvent) => goToPage(e, currentPage - 1)}>Prev</Button>
                  <span>Page {currentPage + 1} of {pageCount}</span>
                  <Button size="small" disabled={!canNext} onClick={(e: SyntheticEvent) => goToPage(e, currentPage + 1)}>Next</Button>
                </div>
              )}
            </DataTable.Pagination>
          </DataTable.Root>
        </Card.Root>
      </div>
    </div>
  )
}

export default App
