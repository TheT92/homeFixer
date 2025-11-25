package com.homefixer.order.service;

import java.io.File;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.ArrayList;

import org.springframework.beans.TypeMismatchException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.homefixer.common.utils.ApiResponse;
import com.homefixer.common.utils.Constants;
import com.homefixer.order.dao.ImageDao;
import com.homefixer.order.entity.ImageEntity;

@Service
public class FileService {
    @Value("${file-save-path}")
    private String fileSavePath;

    @Autowired
    ImageDao iDao;

    public ApiResponse<String> uploadImage(MultipartFile file, Integer orderId) {
        try {
            SimpleDateFormat sdf = new SimpleDateFormat("/yyyy.MM.dd/");
            // 获取文件的名字
            // Get file name
            String originName = file.getOriginalFilename();
            System.out.println("originName:" + originName);
            // 判断文件类型
            // Check file type
            String regex = ".+\\.(jpg|jpeg|png)";
            Pattern pattern = Pattern.compile(regex);
            Matcher matcher = pattern.matcher(originName);
            if (!matcher.matches()) {
                throw new TypeMismatchException(matcher, null);
            }
            // 给上传的文件新建目录
            // Create new directory for uploaded files
            String format = sdf.format(new Date());
            String realPath = fileSavePath + format;
            System.out.println("realPath:" + realPath);
            // 若目录不存在则创建目录
            // Create directory if it doesn't exist
            File folder = new File(realPath);
            if (!folder.exists()) {
                folder.mkdirs();
            }
            // 给上传文件取新的名字，避免重名
            // Give uploaded file a new name to avoid duplicates
            String newName = UUID.randomUUID().toString() + ".jpg";
            // 生成文件，folder为文件目录，newName为文件名
            // Generate file, folder is file directory, newName is file name
            file.transferTo(new File(folder, newName));
            // 生成返回给前端的url
            // String url = req.getScheme() + "://" + req.getServerName() + ":" +
            // req.getServerPort() +"/images"+ format + newName;
            String url = "/images" + format + newName;
            System.out.println("url:" + url);
            // 生成返回给前端的url
            // Generate URL to return to frontend
            // 返回URL
            // Return URL
            Map<String, Object> result = new HashMap<>();
            result.put("status", "success");
            result.put("url", url);

            ImageEntity image = new ImageEntity();
            image.setUrl(url);
            image.setPhysicalPath(realPath);
            image.setCreateTime(java.time.Instant.now());
            image.setOrderId(orderId);
            iDao.save(image);
            return ApiResponse.success(url);
        } catch (TypeMismatchException e) {
            return ApiResponse.error(HttpStatus.UNSUPPORTED_MEDIA_TYPE.value(), "Unsupported file type.");
        } catch (IOException e) {
            return ApiResponse.error(HttpStatus.UNSUPPORTED_MEDIA_TYPE.value(), "Unsupported file type.");
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }

    /**
     * 批量上传多张照片
     * @param files 照片文件列表
     * @param orderId 订单ID
     * @return 上传结果
     * 
     * Batch upload multiple photos
     * @param files Photo file list
     * @param orderId Order ID
     * @return Upload result
     */
    public ApiResponse<List<String>> batchUploadImage(List<MultipartFile> files, Integer orderId) {
        try {
            if (files == null || files.isEmpty()) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "No files provided");
            }
            
            if (files.size() > 3) {
                return ApiResponse.error(HttpStatus.BAD_REQUEST.value(), "Maximum 3 photos allowed");
            }

            List<String> uploadedUrls = new ArrayList<>();
            SimpleDateFormat sdf = new SimpleDateFormat("/yyyy.MM.dd/");
            String format = sdf.format(new Date());
            String realPath = fileSavePath + format;
            
            // 若目录不存在则创建目录
            // Create directory if it doesn't exist
            File folder = new File(realPath);
            if (!folder.exists()) {
                folder.mkdirs();
            }

            for (MultipartFile file : files) {
                // 获取文件的名字
                // Get file name
                String originName = file.getOriginalFilename();
                if (originName == null) {
                    continue;
                }
                
                // 判断文件类型
                // Check file type
                String regex = ".+\\.(jpg|jpeg|png)";
                Pattern pattern = Pattern.compile(regex);
                Matcher matcher = pattern.matcher(originName);
                if (!matcher.matches()) {
                    continue; // 跳过不支持的文件类型
                    // Skip unsupported file types
                }
                
                // 给上传文件取新的名字，避免重名
                // Give uploaded file a new name to avoid duplicates
                String newName = UUID.randomUUID().toString() + ".jpg";
                // 生成文件
                // Generate file
                file.transferTo(new File(folder, newName));
                
                // 生成返回给前端的url
                // Generate URL to return to frontend
                String url = "/images" + format + newName;
                uploadedUrls.add(url);
                
                // 保存到数据库
                ImageEntity image = new ImageEntity();
                image.setUrl(url);
                image.setPhysicalPath(realPath);
                image.setCreateTime(java.time.Instant.now());
                image.setOrderId(orderId);
                iDao.save(image);
            }
            
            if (uploadedUrls.isEmpty()) {
                return ApiResponse.error(HttpStatus.UNSUPPORTED_MEDIA_TYPE.value(), "No valid files uploaded");
            }
            
            return ApiResponse.success(uploadedUrls);
        } catch (IOException e) {
            return ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "File upload failed: " + e.getMessage());
        } catch (Exception e) {
            return ApiResponse.error(HttpStatus.EXPECTATION_FAILED.value(),
                    e.getMessage() != null ? e.getMessage() : Constants.ERROR_MSG_DEFAULT);
        }
    }
}
