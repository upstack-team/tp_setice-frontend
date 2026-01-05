import { type PedagogicalSpace } from '../types';

interface SpaceListProps {
  spaces: PedagogicalSpace[];
  onSelectSpace: (space: PedagogicalSpace) => void;
}

const SpaceList = ({ spaces, onSelectSpace }: SpaceListProps) => {
  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          Espaces pédagogiques
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-gray-500">
          Liste des espaces existants ({spaces.length})
        </p>
      </div>
      
      {spaces.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Aucun espace pédagogique créé</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {spaces.map((space) => (
            <li 
              key={space.id} 
              onClick={() => onSelectSpace(space)}
              className="hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-indigo-600 truncate">
                      {space.name}
                    </p>
                    <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap sm:space-x-6">
                      <div className="flex items-center text-sm text-gray-500">
                        <span className="font-medium">Matières:</span>
                        <span className="ml-1">{space.subject}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <span className="font-medium">Créé le:</span>
                        <span className="ml-1">{space.createdAt}</span>
                      </div>
                    </div>
                    {space.description && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                        {space.description}
                      </p>
                    )}
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      {space.members} membre{space.members !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SpaceList;