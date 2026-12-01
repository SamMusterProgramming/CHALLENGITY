import ExpoModulesCore
import Foundation

private let uploadStatusDefaultsKey = "itri_upload_state"
private let backgroundSessionIdentifier = "com.challengify.itri-upload"

private final class ItriUploadManager: NSObject,
                                        URLSessionDelegate,
                                        URLSessionTaskDelegate,
                                        URLSessionDataDelegate {

  static let shared = ItriUploadManager()

  private let lock = NSLock()
  private var session: URLSession!

  // taskIdentifier -> jobId
  private var taskToJob: [Int: String] = [:]

  // jobId -> response body received from the server
  private var responseData: [String: Data] = [:]

  // AppDelegate completion handler for background URLSession events
  private var backgroundCompletionHandler: (() -> Void)?

  private override init() {
    super.init()

    let configuration =
      URLSessionConfiguration.background(
        withIdentifier: backgroundSessionIdentifier
      )

    configuration.isDiscretionary = false
    configuration.sessionSendsLaunchEvents = true
    configuration.waitsForConnectivity = true

    session = URLSession(
      configuration: configuration,
      delegate: self,
      delegateQueue: nil
    )
  }

  // MARK: - Public API

  func startUpload(
    jobId: String,
    uploadUrl: String,
    authorization: String,
    filePath: String,
    fileName: String,
    contentType: String
  ) throws -> Bool {

    guard !jobId.isEmpty else {
      throw NSError(
        domain: "ItriUpload",
        code: 1,
        userInfo: [
          NSLocalizedDescriptionKey:
            "Upload job ID is required"
        ]
      )
    }

    guard !uploadUrl.isEmpty else {
      throw NSError(
        domain: "ItriUpload",
        code: 2,
        userInfo: [
          NSLocalizedDescriptionKey:
            "Upload URL is required"
        ]
      )
    }

    guard !authorization.isEmpty else {
      throw NSError(
        domain: "ItriUpload",
        code: 3,
        userInfo: [
          NSLocalizedDescriptionKey:
            "Authorization is required"
        ]
      )
    }

    guard !filePath.isEmpty else {
      throw NSError(
        domain: "ItriUpload",
        code: 4,
        userInfo: [
          NSLocalizedDescriptionKey:
            "Upload file path is required"
        ]
      )
    }

    let fileURL: URL

    if filePath.hasPrefix("file://") {
      guard let parsedURL = URL(string: filePath) else {
        throw NSError(
          domain: "ItriUpload",
          code: 5,
          userInfo: [
            NSLocalizedDescriptionKey:
              "Invalid file URI: \(filePath)"
          ]
        )
      }

      fileURL = parsedURL
    } else {
      fileURL = URL(fileURLWithPath: filePath)
    }

    guard FileManager.default.fileExists(
      atPath: fileURL.path
    ) else {
      throw NSError(
        domain: "ItriUpload",
        code: 5,
        userInfo: [
          NSLocalizedDescriptionKey:
            "Upload file does not exist: \(filePath)"
        ]
      )
    }

    // Do not create a duplicate native task if one already exists.
    if let existingTask = existingTask(for: jobId) {

      let currentStatus =
        status(for: jobId)?["status"] as? String

      if currentStatus == "SCHEDULED" ||
         currentStatus == "UPLOADING" ||
         currentStatus == "STOPPED" {

        lock.lock()
        taskToJob[
          existingTask.taskIdentifier
        ] = jobId
        lock.unlock()

        return true
      }

      if currentStatus == "COMPLETED" {
        return true
      }

      if currentStatus == "CANCELLED" {
        removeTaskMapping(for: jobId)
      }
    }

    guard let uploadURL = URL(string: uploadUrl) else {
      throw NSError(
        domain: "ItriUpload",
        code: 6,
        userInfo: [
          NSLocalizedDescriptionKey:
            "Invalid upload URL"
        ]
      )
    }

    var request = URLRequest(
      url: uploadURL
    )

    request.httpMethod = "POST"

    request.setValue(
      authorization,
      forHTTPHeaderField: "Authorization"
    )

    request.setValue(
      fileName.addingPercentEncoding(
        withAllowedCharacters: .urlPathAllowed
      ),
      forHTTPHeaderField: "X-Bz-File-Name"
    )

    request.setValue(
      contentType,
      forHTTPHeaderField: "Content-Type"
    )

    request.setValue(
      "do_not_verify",
      forHTTPHeaderField: "X-Bz-Content-Sha1"
    )

    let attributes =
      try FileManager.default.attributesOfItem(
        atPath: fileURL.path
      )

    let fileSize =
      (attributes[.size] as? NSNumber)?.int64Value ?? 0

    saveState(
      jobId: jobId,
      state: [
        "status": "SCHEDULED",
        "fileName": fileName,
        "filePath": fileURL.path,
        "bytesTotal": fileSize,
        "bytesUploaded": Int64(0)
      ]
    )

    let task =
      session.uploadTask(
        with: request,
        fromFile: fileURL
      )

    task.taskDescription = jobId

    lock.lock()
    taskToJob[
      task.taskIdentifier
    ] = jobId
    lock.unlock()

    task.resume()

    return true
  }

  func cancelUpload(
    jobId: String
  ) -> Bool {

    guard let task =
      existingTask(for: jobId)
    else {
      saveState(
        jobId: jobId,
        state: [
          "status": "CANCELLED"
        ]
      )

      return true
    }

    task.cancel()

    saveState(
      jobId: jobId,
      state: [
        "status": "CANCELLED"
      ]
    )

    removeTaskMapping(
      for: jobId
    )

    return true
  }

  func getUploadStatus(
    jobId: String
  ) -> String? {

    guard let state =
      status(for: jobId)
    else {
      return nil
    }

    guard
      let data =
        try? JSONSerialization.data(
          withJSONObject: state,
          options: []
        )
    else {
      return nil
    }

    return String(
      data: data,
      encoding: .utf8
    )
  }

  // MARK: - Diagnostics

  func getBackgroundTasks() -> [[String: Any]] {
    let semaphore = DispatchSemaphore(value: 0)

    var result: [[String: Any]] = []

    session.getAllTasks { tasks in
      result = tasks.compactMap { task in
        guard let uploadTask = task as? URLSessionUploadTask else {
          return nil
        }

        return [
          "taskIdentifier": uploadTask.taskIdentifier,
          "jobId": uploadTask.taskDescription ?? "",
          "state": uploadTask.state.rawValue,
          "countOfBytesSent": uploadTask.countOfBytesSent,
          "countOfBytesExpectedToSend":
            uploadTask.countOfBytesExpectedToSend
        ]
      }

      semaphore.signal()
    }

    semaphore.wait()

    return result
  }

  // MARK: - Background Session Lifecycle

  func handleBackgroundSessionEvents(
    identifier: String,
    completionHandler: @escaping () -> Void
  ) {
    guard identifier == backgroundSessionIdentifier else {
      return
    }

    lock.lock()
    backgroundCompletionHandler = completionHandler
    lock.unlock()

    restoreExistingTasks()
  }

  func urlSessionDidFinishEvents(
    forBackgroundURLSession session: URLSession
  ) {
    guard
      session.configuration.identifier ==
        backgroundSessionIdentifier
    else {
      return
    }

    lock.lock()
    let handler = backgroundCompletionHandler
    backgroundCompletionHandler = nil
    lock.unlock()

    guard let handler else {
      return
    }

    DispatchQueue.main.async {
      handler()
    }
  }

  // MARK: - Task Restoration

  private func restoreExistingTasks() {

    session.getAllTasks { [weak self] tasks in

      guard let self else {
        return
      }

      for task in tasks {

        guard
          let jobId = task.taskDescription,
          !jobId.isEmpty
        else {
          continue
        }

        self.lock.lock()
        self.taskToJob[
          task.taskIdentifier
        ] = jobId
        self.lock.unlock()

        if task.state == .running {

          self.updateStatus(
            jobId: jobId,
            status: "UPLOADING"
          )

        } else if task.state == .suspended {

          self.updateStatus(
            jobId: jobId,
            status: "SCHEDULED"
          )
        }
      }
    }
  }

  private func existingTask(
    for jobId: String
  ) -> URLSessionUploadTask? {

    let semaphore =
      DispatchSemaphore(value: 0)

    var foundTask:
      URLSessionUploadTask?

    session.getAllTasks { tasks in

      foundTask =
        tasks
          .compactMap {
            $0 as? URLSessionUploadTask
          }
          .first {
            $0.taskDescription == jobId
          }

      semaphore.signal()
    }

    semaphore.wait()

    return foundTask
  }

  // MARK: - Upload Progress

  func urlSession(
    _ session: URLSession,
    task: URLSessionTask,
    didSendBodyData bytesSent: Int64,
    totalBytesSent: Int64,
    totalBytesExpectedToSend: Int64
  ) {

    guard
      let jobId =
        task.taskDescription
    else {
      return
    }

    saveState(
      jobId: jobId,
      state: [
        "status": "UPLOADING",
        "bytesTotal":
          totalBytesExpectedToSend,
        "bytesUploaded":
          totalBytesSent
      ]
    )
  }

  // MARK: - Response Data

  func urlSession(
    _ session: URLSession,
    dataTask: URLSessionDataTask,
    didReceive data: Data
  ) {

    guard
      let jobId =
        dataTask.taskDescription
    else {
      return
    }

    lock.lock()

    responseData[jobId, default: Data()]
      .append(data)

    lock.unlock()
  }

  func urlSession(
    _ session: URLSession,
    dataTask: URLSessionDataTask,
    didReceive response: URLResponse,
    completionHandler:
      @escaping (
        URLSession.ResponseDisposition
      ) -> Void
  ) {

    completionHandler(.allow)
  }

  // MARK: - Completion

  func urlSession(
    _ session: URLSession,
    task: URLSessionTask,
    didCompleteWithError error: Error?
  ) {

    guard
      let jobId =
        task.taskDescription
    else {
      return
    }

    if let error {

      let nsError =
        error as NSError

      let existing =
        status(for: jobId)

      let fileName =
        existing?["fileName"] as? String ?? ""

      let filePath =
        existing?["filePath"] as? String ?? ""

      let bytesTotal =
        existing?["bytesTotal"] as? Int64 ?? 0

      let bytesUploaded =
        existing?["bytesUploaded"] as? Int64 ?? 0

      saveState(
        jobId: jobId,
        state: [
          "status": "FAILED",
          "fileName": fileName,
          "filePath": filePath,
          "bytesTotal": bytesTotal,
          "bytesUploaded": bytesUploaded,
          "error":
            nsError.localizedDescription
        ]
      )

      removeTaskMapping(
        for: jobId
      )

      return
    }

    let responseCode =
      (task.response as? HTTPURLResponse)?
        .statusCode ?? 0

    let body: String = {

      lock.lock()

      let data =
        responseData.removeValue(
          forKey: jobId
        )

      lock.unlock()

      guard let data else {
        return ""
      }

      return String(
        data: data,
        encoding: .utf8
      ) ?? ""
    }()

    let current =
      status(for: jobId)

    let fileName =
      current?["fileName"] as? String ?? ""

    let filePath =
      current?["filePath"] as? String ?? ""

    let bytesTotal =
      current?["bytesTotal"] as? Int64 ?? 0

    let bytesUploaded =
      current?["bytesUploaded"] as? Int64 ?? 0

    if responseCode >= 200 &&
       responseCode <= 299 {

      saveState(
        jobId: jobId,
        state: [
          "status": "COMPLETED",
          "fileName": fileName,
          "filePath": filePath,
          "bytesTotal": bytesTotal,
          "bytesUploaded": bytesTotal,
          "response": body
        ]
      )

    } else {

      saveState(
        jobId: jobId,
        state: [
          "status": "FAILED",
          "fileName": fileName,
          "filePath": filePath,
          "bytesTotal": bytesTotal,
          "bytesUploaded": bytesUploaded,
          "error":
            "HTTP \(responseCode)",
          "response": body
        ]
      )
    }

    removeTaskMapping(
      for: jobId
    )
  }

  // MARK: - State

  private func allState()
    -> [String: [String: Any]] {

    guard
      let object =
        UserDefaults.standard.object(
          forKey:
            uploadStatusDefaultsKey
        ) as? [String: Data]
    else {
      return [:]
    }

    var result:
      [String: [String: Any]] = [:]

    for (jobId, data) in object {

      guard
        let json =
          try? JSONSerialization.jsonObject(
            with: data,
            options: []
          ) as? [String: Any]
      else {
        continue
      }

      result[jobId] = json
    }

    return result
  }

  private func status(
    for jobId: String
  ) -> [String: Any]? {

    allState()[jobId]
  }

  private func saveState(
    jobId: String,
    state: [String: Any]
  ) {

    guard
      JSONSerialization.isValidJSONObject(
        state
      ),
      let data =
        try? JSONSerialization.data(
          withJSONObject: state,
          options: []
        )
    else {
      return
    }

    var all =
      UserDefaults.standard.object(
        forKey:
          uploadStatusDefaultsKey
      ) as? [String: Data] ?? [:]

    all[jobId] = data

    UserDefaults.standard.set(
      all,
      forKey:
        uploadStatusDefaultsKey
    )
  }

  private func updateStatus(
    jobId: String,
    status newStatus: String
  ) {

    var current =
      self.status(for: jobId) ?? [:]

    current["status"] = newStatus

    saveState(
      jobId: jobId,
      state: current
    )
  }

  private func removeTaskMapping(
    for jobId: String
  ) {

    lock.lock()

    taskToJob =
      taskToJob.filter {
        $0.value != jobId
      }

    lock.unlock()
  }
}

public class ItriUpload: Module {

  public static func handleBackgroundSessionEvents(
    identifier: String,
    completionHandler: @escaping () -> Void
  ) {
    ItriUploadManager.shared
      .handleBackgroundSessionEvents(
        identifier: identifier,
        completionHandler: completionHandler
      )
  }

  public func definition()
    -> ModuleDefinition {

    Name("ItriUpload")

    AsyncFunction("getBackgroundTasks") {
      ItriUploadManager.shared
        .getBackgroundTasks()
    }

    AsyncFunction("startUpload") {
      (
        jobId: String,
        uploadUrl: String,
        authorization: String,
        filePath: String,
        fileName: String,
        contentType: String
      ) in

      try ItriUploadManager.shared.startUpload(
        jobId: jobId,
        uploadUrl: uploadUrl,
        authorization: authorization,
        filePath: filePath,
        fileName: fileName,
        contentType: contentType
      )
    }

    AsyncFunction("cancelUpload") {
      (jobId: String) in

      ItriUploadManager.shared
        .cancelUpload(
          jobId: jobId
        )
    }

    AsyncFunction("getUploadStatus") {
      (jobId: String) in

      ItriUploadManager.shared
        .getUploadStatus(
          jobId: jobId
        )
    }

    Function("hello") {
      "ItriUpload native module is working"
    }
  }
}