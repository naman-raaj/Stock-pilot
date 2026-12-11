import { useEffect, useState } from 'react';
import { Briefcase, Mail, MapPin, Phone, Search, X } from 'lucide-react';
import Avatar from '../components/common/Avatar';
import Modal from '../components/common/Modal';
import Pagination from '../components/common/Pagination';
import { EmptyState, ErrorState, Skeleton } from '../components/common/Feedback';
import useApiData from '../hooks/useApiData';
import useDebounce from '../hooks/useDebounce';
import { userApi } from '../api/services';

const USERS_PER_PAGE = 12;

function UserDetailsModal({ user, onClose }) {
  const detailRows = [
    ['Username', `@${user.username}`],
    ['Age', `${user.age} years`],
    ['Gender', user.gender],
    ['Role', user.role],
    ['Company', user.company?.name],
    ['Department', user.company?.department],
    ['University', user.university],
    ['Address', user.address ? `${user.address.address}, ${user.address.city}, ${user.address.country}` : '-'],
  ];

  return (
    <Modal title="User details" onClose={onClose} size="medium">
      <div className="user-detail-header">
        <Avatar src={user.image} name={`${user.firstName} ${user.lastName}`} size={72} />
        <div>
          <h3>{user.firstName} {user.lastName}</h3>
          <p>{user.company?.title || 'Team member'}</p>
          <span className="category-chip">{user.role}</span>
        </div>
      </div>

      <ul className="user-contact-list">
        <li><Mail size={16} /> {user.email}</li>
        <li><Phone size={16} /> {user.phone}</li>
      </ul>

      <dl className="user-detail-grid">
        {detailRows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value || '-'}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const search = useDebounce(searchInput, 450).trim();

  useEffect(() => setPage(1), [search]);

  const { data, loading, error, reload } = useApiData(
    () => userApi.list({ page, limit: USERS_PER_PAGE, search }),
    [page, search]
  );

  const users = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="users-page">
      <section className="page-heading">
        <div>
          <h2>Users</h2>
          <p>{pagination ? `${pagination.total} team members` : 'Team directory'} · from the live DummyJSON API</p>
        </div>
      </section>

      <section className="filter-bar">
        <div className="search-box search-box-wide">
          <Search size={17} />
          <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search users by name…" aria-label="Search users" />
          {searchInput && (
            <button type="button" className="search-clear" onClick={() => setSearchInput('')} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>
      </section>

      {loading && !data ? (
        <div className="user-grid">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} height={190} className="skeleton-card" />
          ))}
        </div>
      ) : error && !data ? (
        <ErrorState message={error} onRetry={reload} />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" message="Try searching for a different name." />
      ) : (
        <>
          <div className={`user-grid ${loading ? 'user-grid-loading' : ''}`}>
            {users.map((user, index) => (
              <button
                key={user.id}
                type="button"
                className="user-card"
                style={{ animationDelay: `${Math.min(index, 11) * 35}ms` }}
                onClick={() => setSelectedUser(user)}
              >
                <Avatar src={user.image} name={`${user.firstName} ${user.lastName}`} size={64} />
                <h3>{user.firstName} {user.lastName}</h3>
                <p className="user-card-title">{user.company?.title}</p>
                <ul>
                  <li><Mail size={14} /> <span>{user.email}</span></li>
                  <li><Briefcase size={14} /> <span>{user.company?.name}</span></li>
                  <li><MapPin size={14} /> <span>{user.address?.city}, {user.address?.country}</span></li>
                </ul>
              </button>
            ))}
          </div>

          {pagination && (
            <div className="table-card pagination-only">
              <Pagination page={pagination.page} totalPages={pagination.totalPages} total={pagination.total} limit={pagination.limit} onPageChange={setPage} />
            </div>
          )}
        </>
      )}

      {selectedUser && <UserDetailsModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
    </div>
  );
}
