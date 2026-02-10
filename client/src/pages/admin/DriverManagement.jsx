import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  KeyIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  UserCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import {
  getAllDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
  toggleDriverStatus,
  resetDriverPassword,
  getAvailableBuses
} from '../../services/adminService';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { AdminSidebar, Card, Button, Badge, Input, Modal, LoadingSpinner } from '../../components/common';

const DriverManagement = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAdminAuth();
  
  const [drivers, setDrivers] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [availableBuses, setAvailableBuses] = useState([]);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    licenseNumber: '',
    assignedBus: ''
  });
  const [newPassword, setNewPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    fetchDrivers();
    fetchAvailableBuses();
  }, [pagination.current, searchTerm, statusFilter]);

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const response = await getAllDrivers({
        page: pagination.current,
        limit: 10,
        search: searchTerm,
        status: statusFilter
      });
      
      if (response.success) {
        setDrivers(response.data.drivers);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching drivers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableBuses = async () => {
    try {
      const response = await getAvailableBuses();
      if (response.success) {
        setAvailableBuses(response.data);
      }
    } catch (error) {
      console.error('Error fetching buses:', error);
    }
  };

  const openCreateModal = () => {
    setSelectedDriver(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      phone: '',
      licenseNumber: '',
      assignedBus: ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (driver) => {
    setSelectedDriver(driver);
    setFormData({
      name: driver.name || '',
      email: driver.email || '',
      password: '',
      phone: driver.phone || '',
      licenseNumber: driver.licenseNumber || '',
      assignedBus: driver.assignedBus?._id || ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openDeleteModal = (driver) => {
    setSelectedDriver(driver);
    setIsDeleteModalOpen(true);
  };

  const openPasswordModal = (driver) => {
    setSelectedDriver(driver);
    setNewPassword('');
    setIsPasswordModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');

    try {
      let response;
      
      if (selectedDriver) {
        const updateData = { ...formData };
        delete updateData.password;
        response = await updateDriver(selectedDriver._id, updateData);
      } else {
        if (!formData.password) {
          setFormError('Password is required');
          setSubmitting(false);
          return;
        }
        response = await createDriver(formData);
      }

      if (response.success) {
        setIsModalOpen(false);
        fetchDrivers();
        fetchAvailableBuses();
      } else {
        setFormError(response.message);
      }
    } catch (error) {
      setFormError(error.response?.data?.message || 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      const response = await deleteDriver(selectedDriver._id);
      if (response.success) {
        setIsDeleteModalOpen(false);
        fetchDrivers();
        fetchAvailableBuses();
      }
    } catch (error) {
      console.error('Error deleting driver:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (driverId) => {
    try {
      const response = await toggleDriverStatus(driverId);
      if (response.success) {
        fetchDrivers();
      }
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      return;
    }
    
    setSubmitting(true);
    try {
      const response = await resetDriverPassword(selectedDriver._id, newPassword);
      if (response.success) {
        setIsPasswordModalOpen(false);
        setNewPassword('');
      }
    } catch (error) {
      console.error('Error resetting password:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleStatusFilter = (e) => {
    setStatusFilter(e.target.value);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        {/* Page Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Driver Management</h1>
            <p className="text-[var(--text-secondary)] mt-1">
              Manage and monitor all registered drivers
            </p>
          </div>
          
          <Button onClick={openCreateModal} icon={PlusIcon}>
            Add Driver
          </Button>
        </motion.div>

        {/* Filters */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by name, email, phone, or license..."
                value={searchTerm}
                onChange={handleSearch}
                icon={MagnifyingGlassIcon}
              />
            </div>
            <div className="sm:w-48">
              <div className="relative">
                <FunnelIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                <select
                  value={statusFilter}
                  onChange={handleStatusFilter}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-primary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        </Card>

        {/* Drivers Table */}
        <Card padding="none" className="overflow-hidden">
          {loading ? (
            <div className="p-12">
              <LoadingSpinner size="lg" text="Loading drivers..." />
            </div>
          ) : drivers.length === 0 ? (
            <div className="p-12 text-center">
              <UserCircleIcon className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
              <p className="text-[var(--text-secondary)]">No drivers found</p>
              <Button onClick={openCreateModal} variant="secondary" className="mt-4" icon={PlusIcon}>
                Add your first driver
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[var(--surface-hover)]">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Driver</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Contact</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">License</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Assigned Bus</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-primary)]">
                    {drivers.map((driver, index) => (
                      <motion.tr 
                        key={driver._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-[var(--surface-hover)] transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-brand-500/20 rounded-full flex items-center justify-center">
                              <span className="text-brand-500 font-semibold">
                                {driver.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-[var(--text-primary)]">{driver.name}</p>
                              <p className="text-xs text-[var(--text-muted)]">{driver.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--text-secondary)]">
                          {driver.phone || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--text-secondary)]">
                          {driver.licenseNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {driver.assignedBus ? (
                            <span className="text-brand-500 font-medium">
                              {driver.assignedBus.name || driver.assignedBus.plateNumber}
                            </span>
                          ) : (
                            <span className="text-[var(--text-muted)]">Not assigned</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button onClick={() => handleToggleStatus(driver._id)}>
                            <Badge variant={driver.isActive ? 'success' : 'neutral'} size="sm" dot>
                              {driver.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openEditModal(driver)}
                              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                              title="Edit"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openPasswordModal(driver)}
                              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-warning-500 hover:bg-warning-500/10 transition-colors"
                              title="Reset Password"
                            >
                              <KeyIcon className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openDeleteModal(driver)}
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
              </div>

              {/* Mobile Cards */}
              <div className="lg:hidden divide-y divide-[var(--border-primary)]">
                {drivers.map((driver, index) => (
                  <motion.div
                    key={driver._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-brand-500/20 rounded-xl flex items-center justify-center">
                          <span className="text-brand-500 font-bold text-lg">
                            {driver.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-primary)]">{driver.name}</p>
                          <p className="text-sm text-[var(--text-muted)]">{driver.email}</p>
                        </div>
                      </div>
                      <button onClick={() => handleToggleStatus(driver._id)}>
                        <Badge variant={driver.isActive ? 'success' : 'neutral'} size="sm" dot>
                          {driver.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="text-[var(--text-muted)]">Phone:</span>
                        <span className="ml-2 text-[var(--text-primary)]">{driver.phone || '-'}</span>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)]">License:</span>
                        <span className="ml-2 text-[var(--text-primary)]">{driver.licenseNumber}</span>
                      </div>
                    </div>
                    
                    {driver.assignedBus && (
                      <div className="text-sm mb-3">
                        <span className="text-[var(--text-muted)]">Bus:</span>
                        <span className="ml-2 text-brand-500 font-medium">
                          {driver.assignedBus.name || driver.assignedBus.plateNumber}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => openEditModal(driver)} icon={PencilIcon}>
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => openPasswordModal(driver)} icon={KeyIcon}>
                        Reset
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => openDeleteModal(driver)} icon={TrashIcon} className="text-danger-500">
                        Delete
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="px-6 py-4 border-t border-[var(--border-primary)] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-[var(--text-secondary)]">
                    Showing page {pagination.current} of {pagination.pages} ({pagination.total} total)
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPagination(prev => ({ ...prev, current: prev.current - 1 }))}
                      disabled={pagination.current === 1}
                      icon={ChevronLeftIcon}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPagination(prev => ({ ...prev, current: prev.current + 1 }))}
                      disabled={pagination.current === pagination.pages}
                      icon={ChevronRightIcon}
                      iconPosition="right"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>
      </main>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedDriver ? 'Edit Driver' : 'Add New Driver'}
        description={selectedDriver ? 'Update driver information' : 'Enter driver details to create a new account'}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} loading={submitting}>
              {selectedDriver ? 'Update Driver' : 'Create Driver'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-4 bg-danger-500/10 border border-danger-500/20 rounded-xl">
              <p className="text-danger-500 text-sm">{formError}</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="John Doe"
              required
            />
            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleFormChange}
              placeholder="john@example.com"
              required
            />
          </div>
          
          {!selectedDriver && (
            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleFormChange}
              placeholder="Minimum 6 characters"
              required
            />
          )}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleFormChange}
              placeholder="+1 234 567 890"
            />
            <Input
              label="License Number"
              name="licenseNumber"
              value={formData.licenseNumber}
              onChange={handleFormChange}
              placeholder="DL-12345678"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Assign Bus
            </label>
            <select
              name="assignedBus"
              value={formData.assignedBus}
              onChange={handleFormChange}
              className="w-full px-4 py-3 rounded-xl bg-[var(--surface-input)] border border-[var(--border-primary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500"
            >
              <option value="">No bus assigned</option>
              {availableBuses.map(bus => (
                <option key={bus._id} value={bus._id}>
                  {bus.name || bus.plateNumber}
                </option>
              ))}
              {selectedDriver?.assignedBus && !availableBuses.find(b => b._id === selectedDriver.assignedBus._id) && (
                <option value={selectedDriver.assignedBus._id}>
                  {selectedDriver.assignedBus.name || selectedDriver.assignedBus.plateNumber} (Current)
                </option>
              )}
            </select>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Driver"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={submitting}>
              Delete Driver
            </Button>
          </>
        }
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-danger-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <ExclamationTriangleIcon className="w-8 h-8 text-danger-500" />
          </div>
          <p className="text-[var(--text-primary)]">
            Are you sure you want to delete <strong>{selectedDriver?.name}</strong>?
          </p>
          <p className="text-sm text-[var(--text-muted)] mt-2">
            This action cannot be undone.
          </p>
        </div>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        title="Reset Password"
        description={`Set a new password for ${selectedDriver?.name}`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleResetPassword} loading={submitting} disabled={!newPassword || newPassword.length < 6}>
              Reset Password
            </Button>
          </>
        }
      >
        <form onSubmit={handleResetPassword}>
          <Input
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            helperText="Password must be at least 6 characters"
            required
          />
        </form>
      </Modal>
    </div>
  );
};

export default DriverManagement;
