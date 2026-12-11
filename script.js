// GitHubで共有しているデータのURL
const SHARED_DATA_URL =
    "./shared-data.json";

// 共有データを保存する変数
let sharedHomeworkList = [];
let sharedTestList = [];
let sharedTimetableImage = "";

// GitHubから共有データを読み込む
async function loadSharedData() {

    try {

        const response = await fetch(
            SHARED_DATA_URL + "?t=" + Date.now()
        );

        if (!response.ok) {
            throw new Error("共有データを読み込めませんでした。");
        }

        const data = await response.json();

        sharedHomeworkList = Array.isArray(data.homeworkList)
            ? data.homeworkList
            : [];

        sharedTestList = Array.isArray(data.testList)
            ? data.testList
            : [];

        sharedTimetableImage =
            typeof data.timetableImage === "string"
                ? data.timetableImage
                : "";

        console.log("共有データを読み込みました！");

    } catch (error) {

        console.error("共有データの読み込みエラー:", error);

    }

}
// データを保存する共通関数
function saveData(key, data) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(data)
        );

        return true;

    } catch (error) {

        console.error("データの保存に失敗しました:", error);

        return false;

    }

}


// データを読み込む共通関数
function loadData(key, defaultValue) {

    try {

        const savedData = localStorage.getItem(key);

        if (savedData === null) {
            return defaultValue;
        }

        return JSON.parse(savedData);

    } catch (error) {

        console.error("データの読み込みに失敗しました:", error);

        return defaultValue;

    }

}


/* =========================
   1. 現在の日付を表示する
========================= */

const dateElement = document.getElementById("current-date");

const today = new Date();

const year = today.getFullYear();
const month = today.getMonth() + 1;
const day = today.getDate();

dateElement.textContent =
    `${year}年${month}月${day}日`;


// サイドバーの画面切り替え

const menuLinks = document.querySelectorAll(".menu a");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("page-title");

menuLinks.forEach(function(link) {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const targetPage = link.dataset.page;

        // 全画面を非表示にする
        pages.forEach(function(page) {
            page.classList.remove("active");
        });

        // 選択した画面を表示する
        document.getElementById(targetPage)
            .classList.add("active");

        // メニューの選択状態を変更する
        menuLinks.forEach(function(menu) {
            menu.classList.remove("active");
        });

        link.classList.add("active");

        // タイトルを変更する
        pageTitle.textContent = link.textContent.trim();

    });

});


/* =========================
   4. 起動確認
========================= */

console.log("School Life Managerが起動しました！");



/* =========================
   5. 宿題・課題管理機能
   localStorage対応版
========================= */

// HTMLの要素を取得する
const homeworkTitle =
    document.getElementById("homework-title");

const homeworkDate =
    document.getElementById("homework-date");

const addHomeworkButton =
    document.getElementById("add-homework-button");

const homeworkItems =
    document.getElementById("homework-items");

const homeworkMessage =
    document.getElementById("homework-message");

const homeworkCount =
    document.getElementById("homework-count");


// 保存されている課題を読み込む
let homeworkList = loadData(
    "homeworkList",
    []
);

if (!Array.isArray(homeworkList)) {
    homeworkList = [];
}



// 課題を保存する関数
function saveHomeworks() {

    const result = saveData(
        "homeworkList",
        homeworkList
    );

    if (!result) {
        console.log("宿題データを保存できませんでした。");
    }

}


// 課題を画面に表示する関数
function displayHomeworks() {

    homeworkItems.innerHTML = "";

    let incompleteCount = 0;

    // 課題を並べ替える
const sortedHomeworkList = [...homeworkList].sort(function(a, b) {

    // 未完了の課題を先に表示
    if (a.completed !== b.completed) {
        return Number(a.completed) - Number(b.completed);
    }

    // 提出期限が早い順に並べる
    return a.date.localeCompare(b.date);

});


// 並べ替えた課題を1つずつ表示
sortedHomeworkList.forEach(function(homework) {

    // 元の配列での位置を取得
    const index = homeworkList.indexOf(homework);

        const li = document.createElement("li");

        li.className = "homework-item";

        if (homework.completed) {
            li.classList.add("completed");
        } else {
            incompleteCount++;
        }

        // 課題情報
        const info = document.createElement("div");
        info.className = "homework-info";

        const name = document.createElement("div");
        name.className = "homework-name";
        name.textContent = homework.title;

        const deadline = document.createElement("div");
        deadline.className = "homework-deadline";
        deadline.textContent =
            "提出期限：" + homework.date;

        info.appendChild(name);
        info.appendChild(deadline);

        // ボタンをまとめる
        const actions = document.createElement("div");
        actions.className = "homework-actions";

        // 完了ボタン
        const completeButton = document.createElement("button");

        completeButton.className = "complete-button";

        completeButton.textContent =
            homework.completed ? "未完了に戻す" : "完了";

        completeButton.addEventListener("click", function() {

            homeworkList[index].completed =
                !homeworkList[index].completed;

            saveHomeworks();
            displayHomeworks();
            updateDashboard();


        });

        // 削除ボタン
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-button";
        deleteButton.textContent = "削除";

        deleteButton.addEventListener("click", function() {

            homeworkList.splice(index, 1);

            saveHomeworks();
            displayHomeworks();
            updateDashboard();

        });

        // HTMLに追加
        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        li.appendChild(info);
        li.appendChild(actions);

        homeworkItems.appendChild(li);

    });
    // 共有された宿題を表示
sharedHomeworkList.forEach(function(homework) {

    const li = document.createElement("li");
    li.className = "homework-item";

    const info = document.createElement("div");
    info.className = "homework-info";

    const name = document.createElement("div");
    name.className = "homework-name";
    name.textContent = homework.title;

    const deadline = document.createElement("div");
    deadline.className = "homework-deadline";
    deadline.textContent = "提出期限：" + homework.date;

    const sharedLabel = document.createElement("div");
    sharedLabel.textContent = "共有";

    info.appendChild(name);
    info.appendChild(deadline);
    info.appendChild(sharedLabel);

    li.appendChild(info);
    homeworkItems.appendChild(li);

});

        homeworkCount.textContent =
    "未完了の課題：" + incompleteCount + "件";

displayNotifications();
}

// 課題追加ボタン
addHomeworkButton.addEventListener("click", function() {

    const title = homeworkTitle.value.trim();
    const date = homeworkDate.value;

    if (title === "" || date === "") {

        homeworkMessage.textContent =
            "課題名と提出期限を入力してください。";

        return;
    }

    // 今日の日付を取得
    const today = new Date();

    const todayString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    // 提出期限が過去の場合は確認
    if (date < todayString) {

        const confirmed = confirm(
            "提出期限が過去の日付です。このまま登録しますか？"
        );

        if (!confirmed) {
            return;
        }

    }

    const newHomework = {
        title: title,
        date: date,
        completed: false
    };

    homeworkList.push(newHomework);

    // データを保存する
    saveHomeworks();
    updateDashboard();

    homeworkTitle.value = "";
    homeworkDate.value = "";

    homeworkMessage.textContent =
        "課題を追加しました！";

    displayHomeworks();

});

// ==============================
// テスト日程管理機能
// ==============================

// HTMLの要素を取得
const testNameInput =
    document.getElementById("test-name");

const testSubjectInput =
    document.getElementById("test-subject");

const testDateInput =
    document.getElementById("test-date");

const addTestButton =
    document.getElementById("add-test-button");

const testItems =
    document.getElementById("test-items");

const testMessage =
    document.getElementById("test-message");

const testCount =
    document.getElementById("test-count");


// 保存されているテストを読み込む
let testList = loadData(
    "testList",
    []
);

if (!Array.isArray(testList)) {
    testList = [];
}

try {
    const savedTests =
        localStorage.getItem("testList");

    testList = savedTests
        ? JSON.parse(savedTests)
        : [];

    if (!Array.isArray(testList)) {
        testList = [];
    }

} catch (error) {
    testList = [];
}


// テストを保存する関数
function saveTests() {

    saveData("testList", testList);

}


// 残り日数を計算する関数
function getRemainingDays(dateString) {

    const today = new Date();

    const testDate = new Date(dateString);

    const todayUTC = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    const testUTC = Date.UTC(
        testDate.getFullYear(),
        testDate.getMonth(),
        testDate.getDate()
    );

    const difference = testUTC - todayUTC;

    return Math.round(
        difference / (1000 * 60 * 60 * 24)
    );

}


// テストを画面に表示する関数
function displayTests() {

    testItems.innerHTML = "";

    // テストの日付が近い順に並べる
    const sortedTests = [...testList].sort(
        function(a, b) {
            return a.date.localeCompare(b.date);
        }
    );

    sortedTests.forEach(function(test) {

        const remainingDays =
            getRemainingDays(test.date);

        let remainingText = "";

        if (remainingDays > 0) {
            remainingText =
                `テストまであと${remainingDays}日`;
        } else if (remainingDays === 0) {
            remainingText = "今日がテスト日です！";
        } else {
            remainingText = "終了したテスト";
        }

        // テストカードを作成
        const testItem =
            document.createElement("div");

        testItem.className = "test-item";

            // 終了したテストに専用クラスを追加
            if (remainingDays < 0) {
                testItem.classList.add("test-item-past");
            }

        const testInfo =
            document.createElement("div");

        testInfo.className = "test-info";

        const name =
            document.createElement("h3");

        name.textContent = test.name;

        const subject =
            document.createElement("p");

        subject.textContent =
            `教科：${test.subject}`;

        const date =
            document.createElement("p");

        date.textContent =
            `日付：${test.date}`;

        const remaining =
            document.createElement("p");

        remaining.className = "test-remaining";

        remaining.textContent = remainingText;

        const deleteButton =
            document.createElement("button");

        deleteButton.textContent = "削除";

        deleteButton.className =
            "test-delete-button";

        // 削除ボタン
        deleteButton.addEventListener(
            "click",
            function() {

                testList = testList.filter(
                    function(item) {
                        return item.id !== test.id;
                    }
                );

                saveTests();

                displayTests();

                updateDashboard();
            }
        );

        // HTMLに追加
        testInfo.appendChild(name);
        testInfo.appendChild(subject);
        testInfo.appendChild(date);
        testInfo.appendChild(remaining);

        testItem.appendChild(testInfo);
        testItem.appendChild(deleteButton);

        testItems.appendChild(testItem);

    });

    // 共有されたテストを表示
sharedTestList.forEach(function(test) {

    const testItem = document.createElement("div");
    testItem.className = "test-item";

    const testInfo = document.createElement("div");
    testInfo.className = "test-info";

    const name = document.createElement("h3");
    name.textContent = test.name;

    const subject = document.createElement("p");
    subject.textContent = "教科：" + test.subject;

    const date = document.createElement("p");
    date.textContent = "日付：" + test.date;

    const sharedLabel = document.createElement("p");
    sharedLabel.textContent = "共有";

    testInfo.appendChild(name);
    testInfo.appendChild(subject);
    testInfo.appendChild(date);
    testInfo.appendChild(sharedLabel);

    testItem.appendChild(testInfo);

    testItems.appendChild(testItem);

});

    testCount.textContent =
    `登録数：${testList.length}件`;

displayNotifications();

}


// テスト追加ボタン
addTestButton.addEventListener(
    "click",
    function() {

        const name = testNameInput.value.trim();

        const subject =
            testSubjectInput.value.trim();

        const date = testDateInput.value;

        // 入力チェック
        if (name === "" || subject === "" || date === "") {

            testMessage.textContent =
                "すべての項目を入力してください。";

            return;

        }

        // 今日の日付を取得
        const today = new Date();

        const todayString =
            today.getFullYear() + "-" +
            String(today.getMonth() + 1).padStart(2, "0") + "-" +
            String(today.getDate()).padStart(2, "0");

        // テスト日が過去の場合は確認
        if (date < todayString) {

            const confirmed = confirm(
                "テスト日が過去の日付です。このまま登録しますか？"
            );

            if (!confirmed) {
                return;
            }

        }

        // 新しいテストを作成
        const newTest = {

            id: Date.now(),

            name: name,

            subject: subject,

            date: date

        };

        // 配列に追加
        testList.push(newTest);

        // 保存
        saveTests();

        updateDashboard();

        // 入力欄を空にする
        testNameInput.value = "";
        testSubjectInput.value = "";
        testDateInput.value = "";

        testMessage.textContent =
            "テストを追加しました！";

        // 画面を更新
        displayTests();

    }
);


// 最初の画面表示
displayTests();
// 最初に課題を表示
displayHomeworks();


// ==============================
// ホーム画面のデータ連携
// ==============================


// HTMLの要素を取得
const dashboardHomeworkCount =
    document.getElementById("dashboard-homework-count");

const dashboardTestDays =
    document.getElementById("dashboard-test-days");

// ホーム画面を更新する関数

function updateDashboard() {

    const today = new Date();

    // ① 未完了の課題数を計算

    const unfinishedHomeworks =
        homeworkList.filter(function(item) {
            return item.completed === false;
        });

    dashboardHomeworkCount.textContent =
        unfinishedHomeworks.length;


    // ② 次のテストまでの日数を計算

    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    const upcomingTests =
        testList
            .filter(function(item) {
                return item.date >= todayString;
            })
            .sort(function(a, b) {
                return a.date.localeCompare(b.date);
            });

    if (upcomingTests.length > 0) {

        const nextTest = upcomingTests[0];

        const remainingDays =
            getRemainingDays(nextTest.date);

        if (remainingDays === 0) {

            dashboardTestDays.textContent =
                "今日！";

        } else {

            dashboardTestDays.textContent =
                `${remainingDays}日`;

        }

    } else {

        dashboardTestDays.textContent =
            "未登録";

    }
    }




// 最初にホーム画面を更新

updateDashboard();



// ==============================
// データのバックアップ機能
// ==============================

const backupButton =
    document.getElementById("backup-button");

const backupMessage =
    document.getElementById("backup-message");

backupButton.addEventListener("click", function() {

    // 保存するデータをまとめる
    const backupData = {
        homeworkList: homeworkList,
        testList: testList,
        timetableImage: localStorage.getItem("timetableImage")
    };

    // JSON形式に変換する
    const jsonData = JSON.stringify(
        backupData,
        null,
        2
    );

    // ダウンロード用のファイルを作る
    const blob = new Blob(
        [jsonData],
        { type: "application/json" }
    );

    // ダウンロード用URLを作成
    const url = URL.createObjectURL(blob);

    // ダウンロード処理
    const link = document.createElement("a");

    link.href = url;

    const today = new Date();

    const date =
        `${today.getFullYear()}-` +
        `${String(today.getMonth() + 1).padStart(2, "0")}-` +
        `${String(today.getDate()).padStart(2, "0")}`;

    link.download = `SchoolLifeManager-${date}.json`;

    link.click();

    // URLを解放する
    URL.revokeObjectURL(url);

    backupMessage.textContent =
        "バックアップが完了しました！";

});





// 日付を比較するための関数
function parseLocalDate(dateString) {

    if (!dateString) {
        return null;
    }

    const parts = dateString.split("-");

    if (parts.length !== 3) {
        return null;
    }

    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);

    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return date;
}


// 通知を表示する関数
function displayNotifications() {

    const notificationList =
        document.getElementById("notification-list");

    const notificationEmpty =
        document.getElementById("notification-empty");

    notificationList.replaceChildren();

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    let notificationCount = 0;


    // 通知を追加する関数
    function addNotification(title, description, type) {

        const notification = document.createElement("div");

        notification.className =
            "notification-item " + type;

        const titleElement = document.createElement("p");

        titleElement.className = "notification-title";
        titleElement.textContent = title;

        const descriptionElement = document.createElement("p");

        descriptionElement.className = "notification-description";
        descriptionElement.textContent = description;

        notification.appendChild(titleElement);
        notification.appendChild(descriptionElement);

        notificationList.appendChild(notification);

        notificationCount++;
    }


    // ① 宿題の通知
    homeworkList.forEach(function(homework) {

        if (homework.completed) {
            return;
        }

        const dueDate = parseLocalDate(homework.date);

        if (!dueDate) {
            return;
        }

        const name = homework.title || homework.name || "宿題";

        if (dueDate.getTime() < today.getTime()) {

            addNotification(
                "提出期限を過ぎています",
                name + " の提出期限が過ぎています。",
                "danger"
            );

        } else if (dueDate.getTime() === today.getTime()) {

            addNotification(
                "今日が提出期限です",
                name + " を今日中に提出しましょう。",
                "warning"
            );

        }

    });


    // ② テストの日程通知
    testList.forEach(function(test) {

        const testDate = parseLocalDate(test.date);

        if (!testDate) {
            return;
        }

        const remainingDays = Math.round(
            (testDate.getTime() - today.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        if (remainingDays >= 0 && remainingDays <= 3) {

            const testName = test.name || test.subject || "テスト";

            addNotification(
                "テストが近づいています",
                testName + " まであと" + remainingDays + "日です。",
                "warning"
            );

        }

    });



    // 通知がない場合
    if (notificationCount === 0) {

        notificationEmpty.style.display = "block";

    } else {

        notificationEmpty.style.display = "none";

    }

}


// 最初に通知を表示
displayNotifications();

// ==============================
// バックアップデータの復元
// ==============================

const restoreFile = document.getElementById("restore-file");
const restoreButton = document.getElementById("restore-button");
const restoreMessage = document.getElementById("restore-message");

// 選択したファイル名を表示する要素
const restoreFileName =
    document.getElementById("restore-file-name");

// ファイルが選択されたときの処理
restoreFile.addEventListener("change", function() {

    if (restoreFile.files.length > 0) {

        restoreFileName.textContent =
            "選択したファイル：" +
            restoreFile.files[0].name;

    } else {

        restoreFileName.textContent =
            "ファイルが選択されていません。";

    }

});

// 復元ボタン
restoreButton.addEventListener("click", function() {

    // ファイルが選択されているか確認
    if (!restoreFile.files || restoreFile.files.length === 0) {
        restoreMessage.textContent = "ファイルを選択してください。";
        return;
    }

    // 現在のデータが上書きされることを確認
    const confirmed = confirm(
        "復元すると現在のデータが上書きされます。続けますか？"
    );

    if (!confirmed) {
        return;
    }

    const file = restoreFile.files[0];
    const reader = new FileReader();

    reader.onload = function(event) {

        try {

            // JSONを読み込む
            const backupData = JSON.parse(event.target.result);

            // 必要なデータが配列であるか確認
            if (
                !Array.isArray(backupData.homeworkList) ||
                !Array.isArray(backupData.testList)
            ) {
                throw new Error("バックアップの形式が正しくありません。");
            }

            // データを保存
            localStorage.setItem(
                "homeworkList",
                JSON.stringify(backupData.homeworkList)
            );

            localStorage.setItem(
                "testList",
                JSON.stringify(backupData.testList)
            );
            // 時間割画像を復元
            if (typeof backupData.timetableImage === "string" && backupData.timetableImage) {
                localStorage.setItem("timetableImage", backupData.timetableImage);
            } else {
                localStorage.removeItem("timetableImage");
            }

            // 復元成功
            restoreMessage.textContent =
                "復元が完了しました。画面を更新します。";

            // 画面を更新
            location.reload();

        } catch (error) {

            // エラーが発生した場合
            restoreMessage.textContent =
                "復元に失敗しました。ファイルを確認してください。";

            console.error("復元エラー:", error);
        }
    };

    // ファイルを読み込む
    reader.readAsText(file);

});


// 時間割画像のアップロード・保存

const timetableImageInput = document.getElementById(
    "timetable-image-input"
);

const timetableImageDisplay = document.getElementById(
    "timetable-image-display"
);


// 保存済みの画像を表示する関数
// 保存済みの時間割画像を表示する関数

// 時間割画像を表示する関数
function displayTimetableImage(imageData, isShared = false) {

    timetableImageDisplay.innerHTML = "";

    // 画像を作成
    const image = document.createElement("img");

    image.src = imageData;
    image.alt = "時間割";

    image.style.width = "100%";
    image.style.maxWidth = "700px";
    image.style.height = "auto";

    timetableImageDisplay.appendChild(image);

    // 共有画像には削除ボタンを付けない
    if (!isShared) {

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "時間割画像を削除";
        deleteButton.className = "timetable-image-delete-button";

        deleteButton.addEventListener("click", function() {

            const confirmed = confirm(
                "時間割画像を削除しますか？"
            );

            if (!confirmed) {
                return;
            }

            localStorage.removeItem("timetableImage");

            timetableImageDisplay.innerHTML =
                "<p class='timetable-image-empty'>" +
                "時間割画像はまだ登録されていません。" +
                "</p>";

            timetableImageInput.value = "";

        });

        timetableImageDisplay.appendChild(deleteButton);

    }

}



// 保存済み画像を読み込む
const savedTimetableImage = localStorage.getItem(
    "timetableImage"
);

if (savedTimetableImage) {
    displayTimetableImage(savedTimetableImage);
}


// 画像をアップロードしたときの処理
timetableImageInput.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) {
      return;
    }

    // 対応する画像形式
    const allowedImageTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    // 対応形式以外を拒否
    if (!allowedImageTypes.includes(file.type)) {

        alert(
            "JPEG、PNG、WebP形式の画像を選択してください。"
        );

        timetableImageInput.value = "";
        return;
    }

    // 画像のサイズを確認（2MBまで）
    if (file.size > 2 * 1024 * 1024) {
        alert("画像は2MB以下にしてください。");
        timetableImageInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {

        try {

            // ブラウザに画像を保存
            localStorage.setItem(
                "timetableImage",
                reader.result
            );

            // 画像を画面に表示
            displayTimetableImage(reader.result);

        } catch (error) {

            console.error("時間割画像の保存エラー:", error);

            alert(
                "画像を保存できませんでした。画像サイズを小さくするか、ブラウザの保存容量を確認してください。"
            );

        }
    };
    
loadSharedData().then(function() {

    console.log("共有された宿題：", sharedHomeworkList);
    console.log("共有されたテスト：", sharedTestList);
    console.log("共有された時間割画像：", sharedTimetableImage);

    // 共有データを読み込んだあとに画面を更新
    displayHomeworks();
    displayTests();
    updateDashboard();

    // 共有された時間割画像を表示
    if (sharedTimetableImage) {
        displayTimetableImage(sharedTimetableImage, true);
    }

    // 共有された時間割画像を表示
    if (sharedTimetableImage) {
        displayTimetableImage(sharedTimetableImage, true);
    }
});
    

    reader.readAsDataURL(file);

});
