import { Users, Search, TrendingUp } from 'lucide-react';
import { StudyGroup, User, JoinRequest } from '../App';
import { GroupDetail } from './GroupDetail';

type StudyGroupsProps = {
  groups: StudyGroup[];
  selectedGroup: StudyGroup | null;
  currentUser: User;
  joinRequests: JoinRequest[];
  onToggleJoin: (groupId: string) => void;
  onRequestJoin: (groupId: string) => void;
  onApproveRequest: (requestId: string) => void;
  onRejectRequest: (requestId: string) => void;
  onViewGroup: (groupId: string) => void;
  onBackToGroups: () => void;
};

export function StudyGroups({ groups, selectedGroup, currentUser, joinRequests, onToggleJoin, onRequestJoin, onApproveRequest, onRejectRequest, onViewGroup, onBackToGroups }: StudyGroupsProps) {
  // If a group is selected, show the detail view
  if (selectedGroup) {
    const groupRequests = joinRequests.filter(r => r.groupId === selectedGroup.id && r.status === 'pending');
    const isAdmin = selectedGroup.adminId === currentUser.id;

    return (
      <GroupDetail 
        group={selectedGroup}
        currentUser={currentUser}
        joinRequests={groupRequests}
        isAdmin={isAdmin}
        onBack={onBackToGroups}
        onToggleJoin={onToggleJoin}
        onApproveRequest={onApproveRequest}
        onRejectRequest={onRejectRequest}
        onRequestJoin={onRequestJoin}
      />
    );
  }

  // Otherwise show the groups list
  const joinedGroups = groups.filter(g => g.joined);
  const suggestedGroups = groups.filter(g => !g.joined);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl mb-4">Study Groups</h2>
        <p className="text-gray-600 mb-4">
          Connect with students worldwide, share knowledge, and learn together
        </p>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search for groups by subject, class, or exam..."
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Your Groups */}
      {joinedGroups.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3>Your Groups ({joinedGroups.length})</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {joinedGroups.map((group) => (
              <div key={group.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex gap-4">
                  <img 
                    src={group.avatar} 
                    alt={group.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="mb-1">{group.name}</h4>
                        <p className="text-sm text-gray-600 mb-2">{group.description}</p>
                        <div className="flex gap-3 text-sm">
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                            {group.subject}
                          </span>
                          <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
                            {group.class}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>{group.members.toLocaleString()} members</span>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onViewGroup(group.id)}
                          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                          Open Group
                        </button>
                        <button 
                          onClick={() => onToggleJoin(group.id)}
                          className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50"
                        >
                          Leave Group
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Groups */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gray-600" />
            <h3>Suggested Groups</h3>
          </div>
        </div>
        <div className="divide-y divide-gray-100">
          {suggestedGroups.map((group) => (
            <div key={group.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex gap-4">
                <img 
                  src={group.avatar} 
                  alt={group.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="mb-1">{group.name}</h4>
                      <p className="text-sm text-gray-600 mb-2">{group.description}</p>
                      <div className="flex gap-3 text-sm">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                          {group.subject}
                        </span>
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
                          {group.class}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>{group.members.toLocaleString()} members</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => onViewGroup(group.id)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                      >
                        Preview
                      </button>
                      {group.requestStatus === 'pending' ? (
                        <button 
                          disabled
                          className="px-4 py-2 border border-yellow-600 text-yellow-600 rounded-lg bg-yellow-50 cursor-not-allowed"
                        >
                          Request Pending
                        </button>
                      ) : group.requestStatus === 'rejected' ? (
                        <button 
                          disabled
                          className="px-4 py-2 border border-red-600 text-red-600 rounded-lg bg-red-50 cursor-not-allowed"
                        >
                          Request Rejected
                        </button>
                      ) : (
                        <button 
                          onClick={() => onRequestJoin(group.id)}
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700"
                        >
                          Request to Join
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Categories */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="mb-4">Browse by Category</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'JEE Preparation', count: '156 groups', color: 'from-blue-500 to-blue-600' },
            { name: 'NEET Preparation', count: '132 groups', color: 'from-green-500 to-green-600' },
            { name: 'Board Exams', count: '98 groups', color: 'from-purple-500 to-purple-600' },
            { name: 'Class 6-8', count: '76 groups', color: 'from-orange-500 to-orange-600' },
            { name: 'Class 9-10', count: '112 groups', color: 'from-pink-500 to-pink-600' },
            { name: 'Class 11-12', count: '145 groups', color: 'from-indigo-500 to-indigo-600' },
          ].map((category) => (
            <button
              key={category.name}
              className={`p-4 bg-gradient-to-r ${category.color} text-white rounded-lg hover:shadow-lg transition-shadow text-left`}
            >
              <p className="mb-1">{category.name}</p>
              <p className="text-sm opacity-90">{category.count}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}