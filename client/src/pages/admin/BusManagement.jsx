import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  TruckIcon,
  UserIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';
import { TruckIcon as TruckIconSolid } from '@heroicons/react/24/solid';
import { AdminSidebar } from '../../components/common';
import { Button, Input, Modal, Badge, LoadingSpinner, Card } from '../../components/common';
import { useAdminAuth } from '../../context/AdminAuthContext';
import {
  getAllBuses,
  createBus,
  updateBus,
  deleteBus,
  toggleBusStatus,
  getAllDrivers
} from '../../services/adminService';

const BusManagement = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAdminAuth();

  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBus, setSelectedBus] = useState(null);
  const [formData, setFormData] = useState({ plateNumber: '', name: '', driverId: '' });
  const [formError, setFormError] = useState('');

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Fetch buses
  useEffect(() => {
    if (isAuthenticated) {
      fetchBuses();
      fetchDrivers();
    }
  }, [isAuthenticated, page, search, statusFilter]);

  const fetchBuses = async () => {
    try {
      setLoading(true);
      const response = await getAllBuses({
        page,
        limit: 10,
        search,
        status: statusFilter
      });
      if (response.success) {
        setBuses(response.data);
        setPagination(response.pagination);
      }
    } catch (error) {
      console.error('Failed to fetch buses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const response = await getAllDrivers({ limit: 100 });
      if (response.success) {
        setDrivers(response.data.drivers || []);
      }
    } catch (error) {
      console.error('Failed to fetch drivers:', error);
    }
  };

  const handleCreate = async () => {
    if (!formData.plateNumber) {
      setFormError('Plate number is required');
      return;
    }

    try {
      const response = await createBus(formData);
      if (response.success) {
        setShowCreateModal(false);
        setFormData({ plateNumber: '', name: '', driverId: '' });
        setFormError('');
        fetchBuses();
      }
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to create bus');
    }
  };

  const handleEdit = async () => {
    if (!formData.plateNumber) {
      setFormError('Plate number is required');
      return;
    }

    try {
      const response = await updateBus(selectedBus._id, formData);
      if (response.success) {
        setShowEditModal(false);
        setSelectedBus(null);
        setFormData({ plateNumber: '', name: '', driverId: '' });
        setFormError('');
        fetchBuses();
      }
    } catch (error) {
      setFormError(error.response?.data?.message || 'Failed to update bus');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await deleteBus(selectedBus._id);
      if (response.success) {
        setShowDeleteModal(false);
        setSelectedBus(null);
        fetchBuses();
      }
    } catch (error) {
      console.error('Failed to delete bus:', error);
    }
  };

  const handleToggleStatus = async (bus) => {
    try {
      const response = await toggleBusStatus(bus._id);
      if (response.success) {
        setBuses(prev =>
          prev.map(b => (b._id === bus._id ? response.data : b))
        );
      }
    } catch (error) {
      console.error('Failed to toggle status:', error);
    }
  };

  const openEditModal = (bus) => {
    setSelectedBus(bus);
    setFormData({
      plateNumber: bus.plateNumber,
      name: bus.name || '',
      driverId: bus.driver?._id || ''
    });
    setFormError('');
    setShowEditModal(true);
  };

  const openDeleteModal = (bus) => {
    setSelectedBus(bus);
    setShowDeleteModal(true);
  };

  // Get available drivers (not assigned to any bus or assigned to this bus)
  const getAvailableDrivers = () => {
    return drivers.filter(
      driver => !driver.assignedBus || driver.assignedBus === selectedBus?._id
    );
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)]">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <AdminSidebar />

      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Bus Management</h1>
            <p className="text-[var(--text-secondary)] mt-1">Manage all buses in the system</p>
          </div>
          <Button onClick={() => {
            setFormData({ plateNumber: '', name: '', driverId: '' });
            setFormError('');
            setShowCreateModal(true);
          }} icon={PlusIcon}>
            Add Bus
          </Button>
        </div>

        {/* Filters */}
        <Card padding="default" className="mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by plate number or name..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                icon={MagnifyingGlassIcon}
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </Card>

        {/* Buses Table - Desktop */}
        <div className="hidden md:block">
          <Card padding="none" className="overflow-hidden">
            {loading ? (
              <div className="p-12">
                <LoadingSpinner size="lg" text="Loading buses..." />
              </div>
            ) : buses.length === 0 ? (
              <div className="p-12 text-center">
                <TruckIconSolid className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
                <p className="text-[var(--text-secondary)]">No buses found</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-[var(--surface-hover)]">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                      Bus
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                      Driver
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                      Route
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-primary)]">
                  {buses.map((bus, index) => (
                    <motion.tr
                      key={bus._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-[var(--surface-hover)] transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center">
                            <TruckIcon className="w-5 h-5 text-brand-500" />
                          </div>
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">
                              {bus.name || bus.plateNumber}
                            </p>
                            {bus.name && (
                              <p className="text-sm text-[var(--text-muted)]">{bus.plateNumber}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {bus.driver ? (
                          <div className="flex items-center gap-2">
                            <UserIcon className="w-4 h-4 text-[var(--text-muted)]" />
                            <span className="text-[var(--text-primary)]">{bus.driver.name}</span>
                          </div>
                        ) : (
                          <span className="text-[var(--text-muted)]">Unassigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {bus.currentRoute ? (
                          <div className="flex items-center gap-2">
                            <MapPinIcon className="w-4 h-4 text-[var(--text-muted)]" />
                            <span className="text-[var(--text-primary)]">{bus.currentRoute.name}</span>
                          </div>
                        ) : (
                          <span className="text-[var(--text-muted)]">No route</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => handleToggleStatus(bus)}>
                          <Badge
                            variant={bus.isActive ? 'success' : 'error'}
                            dot
                          >
                            {bus.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(bus)}
                            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                            title="Edit"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(bus)}
                            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-danger-500 hover:bg-danger-500/10 transition-colors"
                            title="Delete"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        {/* Buses Cards - Mobile */}
        <div className="md:hidden space-y-4">
          {loading ? (
            <div className="p-12">
              <LoadingSpinner size="lg" text="Loading buses..." />
            </div>
          ) : buses.length === 0 ? (
            <Card padding="default" className="text-center">
              <TruckIconSolid className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
              <p className="text-[var(--text-secondary)]">No buses found</p>
            </Card>
          ) : (
            buses.map((bus, index) => (
              <motion.div
                key={bus._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card padding="default">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-brand-500/20 flex items-center justify-center">
                        <TruckIcon className="w-6 h-6 text-brand-500" />
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">
                          {bus.name || bus.plateNumber}
                        </p>
                        {bus.name && (
                          <p className="text-sm text-[var(--text-muted)]">{bus.plateNumber}</p>
                        )}
                      </div>
                    </div>
                    <button onClick={() => handleToggleStatus(bus)}>
                      <Badge variant={bus.isActive ? 'success' : 'error'} dot size="sm">
                        {bus.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </button>
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-[var(--text-muted)]" />
                      <span className="text-[var(--text-secondary)]">Driver:</span>
                      <span className="text-[var(--text-primary)]">
                        {bus.driver?.name || 'Unassigned'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPinIcon className="w-4 h-4 text-[var(--text-muted)]" />
                      <span className="text-[var(--text-secondary)]">Route:</span>
                      <span className="text-[var(--text-primary)]">
                        {bus.currentRoute?.name || 'No route'}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-[var(--border-primary)]">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditModal(bus)}
                      icon={PencilIcon}
                      fullWidth
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => openDeleteModal(bus)}
                      icon={TrashIcon}
                      fullWidth
                    >
                      Delete
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <p className="text-sm text-[var(--text-secondary)]">
              Showing {(page - 1) * 10 + 1} to {Math.min(page * 10, pagination.total)} of{' '}
              {pagination.total} buses
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                icon={ChevronLeftIcon}
              >
                Previous
              </Button>
              <span className="text-sm text-[var(--text-primary)]">
                Page {page} of {pagination.pages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
              >
                Next
                <ChevronRightIcon className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Bus"
        description="Enter bus details to add it to the system"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create Bus</Button>
          </>
        }
      >
        <div className="space-y-4">
          {formError && (
            <div className="p-3 bg-danger-500/10 border border-danger-500/20 rounded-xl">
              <p className="text-danger-500 text-sm">{formError}</p>
            </div>
          )}
          <Input
            label="Plate Number"
            value={formData.plateNumber}
            onChange={(e) => setFormData(prev => ({ ...prev, plateNumber: e.target.value }))}
            placeholder="ABC-1234"
            required
          />
          <Input
            label="Bus Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Express Bus 1 (optional)"
            helperText="A friendly name for the bus"
          />
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Assign Driver (Optional)
            </label>
            <select
              value={formData.driverId}
              onChange={(e) => setFormData(prev => ({ ...prev, driverId: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">No driver assigned</option>
              {drivers.filter(d => !d.assignedBus).map(driver => (
                <option key={driver._id} value={driver._id}>
                  {driver.name} ({driver.email})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Bus"
        description="Update bus details"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleEdit}>Save Changes</Button>
          </>
        }
      >
        <div className="space-y-4">
          {formError && (
            <div className="p-3 bg-danger-500/10 border border-danger-500/20 rounded-xl">
              <p className="text-danger-500 text-sm">{formError}</p>
            </div>
          )}
          <Input
            label="Plate Number"
            value={formData.plateNumber}
            onChange={(e) => setFormData(prev => ({ ...prev, plateNumber: e.target.value }))}
            placeholder="ABC-1234"
            required
          />
          <Input
            label="Bus Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Express Bus 1 (optional)"
          />
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Assign Driver
            </label>
            <select
              value={formData.driverId}
              onChange={(e) => setFormData(prev => ({ ...prev, driverId: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">No driver assigned</option>
              {getAvailableDrivers().map(driver => (
                <option key={driver._id} value={driver._id}>
                  {driver.name} ({driver.email})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Bus"
        description={`Are you sure you want to delete "${selectedBus?.name || selectedBus?.plateNumber}"? This action cannot be undone.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete Bus
            </Button>
          </>
        }
      >
        <div className="p-4 bg-danger-500/10 border border-danger-500/20 rounded-xl">
          <p className="text-[var(--text-primary)] text-sm">
            Deleting this bus will remove it from the system and unassign it from any driver.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default BusManagement;
