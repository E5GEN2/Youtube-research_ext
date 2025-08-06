document.addEventListener('DOMContentLoaded', () => {
  const tableBody = document.querySelector('#titlesTable tbody');
  const downloadCsvBtn = document.getElementById('downloadCsvBtn');

  chrome.storage.local.get({ videos: [] }, (data) => {
    data.videos.forEach((video, index) => {
      const row = document.createElement('tr');

      const titleCell = document.createElement('td');
      titleCell.textContent = video.title;

      const starCell = document.createElement('td');
      const starToggle = document.createElement('span');
      starToggle.textContent = video.starred ? '★' : '☆';
      starToggle.style.cursor = 'pointer';
      starToggle.style.fontSize = '18px';

      starToggle.addEventListener('click', () => {
        video.starred = !video.starred;
        starToggle.textContent = video.starred ? '★' : '☆';

        chrome.storage.local.get({ videos: [] }, (storageData) => {
          const updatedVideos = storageData.videos.map((v, i) =>
            i === index ? { ...v, starred: video.starred } : v
          );
          chrome.storage.local.set({ videos: updatedVideos });
        });
      });

      starCell.appendChild(starToggle);

      const linkCell = document.createElement('td');
      if (video.link) {
        const linkElement = document.createElement('a');
        linkElement.href = video.link;
        linkElement.textContent = 'Watch';
        linkElement.target = '_blank';
        linkCell.appendChild(linkElement);
      }

      row.appendChild(titleCell);
      row.appendChild(starCell);
      row.appendChild(linkCell);
      tableBody.appendChild(row);
    });
  });

  downloadCsvBtn.addEventListener('click', () => {
    chrome.storage.local.get({ videos: [] }, (data) => {
      const header = ["Title", "Starred", "Link"];
      const rows = data.videos.map(v => [
        `"${v.title.replace(/"/g, '""')}"`,
        v.starred ? "Yes" : "No",
        `"${v.link || ''}"`
      ]);
      const csvContent = [header, ...rows].map(row => row.join(",")).join("\n");

      const blob = new Blob([csvContent], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "youtube_saved_titles.csv";
      a.click();
      URL.revokeObjectURL(url);
    });
  });

  const resetTableBtn = document.getElementById('resetTableBtn');
  resetTableBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to reset the table?")) {
      chrome.storage.local.set({ videos: [] }, () => {
        location.reload();
      });
    }
  });
});