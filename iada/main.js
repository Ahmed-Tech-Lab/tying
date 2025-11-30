// AppointmentStore: a small persistent store for appointment entries
(function () {
  const STORAGE_KEY = 'appointments_v1';

  function _load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (err) { console.warn('Failed to load appointment store', err); return []; }
  }
  function _save(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

  window.AppointmentStore = {
    getAll() { return _load(); },
    add(entry) {
      const entries = _load();
      entries.push(entry);
      _save(entries);
      return entries;
    },
    clear() { localStorage.removeItem(STORAGE_KEY); },
    remove(index) {
      const entries = _load();
      if (index >= 0 && index < entries.length) {
        entries.splice(index, 1);
        _save(entries);
      }
      return entries;
    },
  };

})();
