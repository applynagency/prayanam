import 'dart:io';
import 'package:dio/dio.dart';
import 'package:image_picker/image_picker.dart';
import '../dio_client.dart';

class PresignResult {
  const PresignResult({
    required this.uploadUrl,
    required this.fileKey,
    required this.publicUrl,
  });

  final String uploadUrl;
  final String fileKey;
  final String publicUrl;

  factory PresignResult.fromJson(Map<String, dynamic> json) {
    return PresignResult(
      uploadUrl: json['uploadUrl'] as String,
      fileKey: json['fileKey'] as String,
      publicUrl: json['publicUrl'] as String,
    );
  }
}

class UploadRepository {
  UploadRepository(this._client);

  final DioClient _client;

  Future<PresignResult> getPresignedUrl({
    required String category,
    required String fileName,
    required String mimeType,
    required int sizeBytes,
    String? docType,
  }) =>
      _client.post(
        '/upload/presign',
        body: {
          'category': category,
          'fileName': fileName,
          'mimeType': mimeType,
          'sizeBytes': sizeBytes,
          if (docType != null) 'docType': docType,
        },
        parser: (d) => PresignResult.fromJson(Map<String, dynamic>.from(d as Map)),
      );

  Future<void> uploadFileToS3({
    required String uploadUrl,
    File? file,
    XFile? xFile,
    required String mimeType,
    void Function(int sent, int total)? onProgress,
  }) async {
    final bytes = xFile != null
        ? await xFile.readAsBytes()
        : await file!.readAsBytes();
    final dio = Dio();
    await dio.put(
      uploadUrl,
      data: bytes,
      options: Options(headers: {'Content-Type': mimeType}),
      onSendProgress: onProgress,
    );
  }
}
