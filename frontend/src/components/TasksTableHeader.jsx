function TasksTableHeader() {
  return (
    <thead className="bg-cream/50 dark:bg-gray-800">
      <tr>
        <th className="text-left py-4 px-6 font-semibold text-violet-deep dark:text-white text-sm">
          Commande
        </th>
        <th className="text-left py-4 px-6 font-semibold text-violet-deep dark:text-white text-sm">
          Service
        </th>
        <th className="text-left py-4 px-6 font-semibold text-violet-deep dark:text-white text-sm">
          Collègues
        </th>
        <th className="text-left py-4 px-6 font-semibold text-violet-deep dark:text-white text-sm">
          Statut
        </th>
        <th className="text-left py-4 px-6 font-semibold text-violet-deep dark:text-white text-sm">
          Actions
        </th>
      </tr>
    </thead>
  );
}
export default TasksTableHeader;

