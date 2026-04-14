<template>
<!--  评论留言组件
推荐您直接访问作者官网查看如何使用：https://undraw.gitee.io/undraw-ui/
-->
  <div >
    <!-- 独立的图片上传按钮 -->
    <div class="upload-section" style="margin-bottom: 16px;">
      <n-upload
        :multiple="true"
        :max="5"
        :show-file-list="false"
        accept="image/*"
        @before-upload="beforeUpload"
        @finish="handleUploadFinish"
      >
        <n-button type="primary" ghost>
          <template #icon>
            <n-icon>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21,15 16,10 5,21"></polyline>
              </svg>
            </n-icon>
          </template>
          上传图片
        </n-button>
      </n-upload>
      
      <!-- 已上传图片预览 -->
      <div v-if="uploadedImages.length > 0" class="uploaded-preview" style="margin-top: 12px;">
        <n-text depth="3" style="font-size: 12px; margin-right: 8px;">已上传图片:</n-text>
        <div style="display: inline-flex; gap: 8px;">
          <img 
            v-for="(imgUrl, index) in uploadedImages" 
            :key="index" 
            :src="imgUrl" 
            style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px; cursor: pointer;"
            @click="previewImage(imgUrl)"
          />
        </div>
      </div>
    </div>

    <u-comment
        style="padding: 0px"
      :config="config"
      @submit="submit"
      @like="like"
      @reply-page="replyPage"
      @get-user="getUser"
      @remove="remove"
      @report="report"
    >

      <template #info="scope" >

          <div class="user-content">

                <span class="name" >{{ scope.user.username }}  </span>

                <span blank="true" class="rank">&nbsp;
                 <n-tag  size="small"  type="error" :bordered="false">
                    站长
                  </n-tag>


                </span>
            &nbsp;
            <n-text depth="3" style="font-size: 8px">
              <n-tag size="small"  :bordered="false">
                <template #icon>
                  <n-icon :component="GolfOutline" />
                </template>
                {{ scope.address }}

              </n-tag>

            </n-text>
            &nbsp;
            <n-text depth="3" :style="{float: clientWidth>660?'right':''}">
                {{scope.createTime}}
            </n-text>


        </div>
      </template>

      <!-- 自定义内容显示，支持显示图片 -->
      <template #content="scope">
        <div>
          <div v-html="scope.content"></div>
          <div v-if="scope.contentImg" class="image-preview">
            <img 
              v-for="(imgUrl, index) in scope.contentImg.split(',')" 
              :key="index" 
              :src="imgUrl" 
              class="comment-image"
              @click="previewImage(imgUrl)"
            />
          </div>
        </div>
      </template>
    </u-comment>

    <!-- 图片预览模态框 -->
    <n-modal v-model:show="showImagePreview" :mask-closable="true">
      <n-card
        style="width: 600px; max-width: 90vw;"
        :bordered="false"
        size="huge"
        role="dialog"
        aria-modal="true"
      >
        <template #header>
          <div>图片预览</div>
        </template>
        <div style="text-align: center;">
          <img :src="previewImageUrl" style="max-width: 100%; max-height: 70vh;" />
        </div>
        <template #footer>
          <n-space justify="end">
            <n-button @click="showImagePreview = false">关闭</n-button>
          </n-space>
        </template>
      </n-card>
    </n-modal>

  </div>
</template>

<script setup lang="js">
import {reactive, ref, watch, onMounted} from 'vue'
import { UToast } from 'undraw-ui'
import {PawOutline} from '@vicons/ionicons5'
import emoji from '../../assets/emoji'
import { getGuestbookApi, createGuestbookApi, uploadFileApi } from '../../utils/api'
//获取用户浏览器信息方法
//import {userAgentObj} from '../../utils/win'
import { v4 as uuidv4 } from "uuid";
import {GolfOutline} from '@vicons/ionicons5'
import {VaeStore} from "../../store";
import {storeToRefs} from "pinia";
import {useMessage} from "naive-ui";
const pageData=reactive({page:1,limit:8,apple:'1'});
const loadingCard=ref(true);
const loadingEnd=ref(false);
const noData=ref(false);
const message = useMessage()
const store = VaeStore();
let {clientWidth,distanceToTop,isdarkTheme,distanceToBottom,userInfo,address} = storeToRefs(store);

// 图片预览相关状态
const showImagePreview = ref(false);
const previewImageUrl = ref('');

// 已上传的图片列表
const uploadedImages = ref([]);


defineOptions({
  name: 'comment'
})
let {userName, userPassword,qqId,userId,userPowerId} = userInfo.value;

const config = reactive({
  user: {
    id: userInfo.value.userId,
    username:userInfo.value.userName,
    avatar: userInfo.value.userHead,
    userPowerId: userInfo.value.userPowerId,
    // 评论id数组 建议:存储方式用户id和文章id和评论id组成关系,根据用户id和文章id来获取对应点赞评论id,然后加入到数组中返回
    likeIds: [userInfo.value.userId, '', 3]
  },
  emoji: emoji,
  comments: [],
  total: 10,
  // 启用图片上传功能
  uploadImage: {
    enabled: true,
    maxSize: 10 * 1024 * 1024, // 10MB
    maxCount: 5,
    accept: 'image/jpeg,image/jpg,image/png,image/gif,image/webp'
  }
})




// 请求获取用户详细信息
const getUser = (uid, show) => {

}
//获取所有留言
const get_LeaveAll=async()=>{
  try {
    loadingCard.value = true;
    const response = await getGuestbookApi({
      page: pageData.page,
      limit: pageData.limit
    });
    
    if (response.data.ec === '0') {
      config.comments = response.data.data.comments;
      config.total = response.data.data.pagination.total;
      
      // 检查是否还有更多数据
      if (response.data.data.comments.length < pageData.limit) {
        loadingEnd.value = true;
      }
    } else {
      message.error('获取留言失败: ' + response.data.em);
    }
  } catch (error) {
    message.error('网络错误，无法获取留言');
    console.error('获取留言失败:', error);
  } finally {
    loadingCard.value = false;
  }
}

// 组件挂载时获取留言
onMounted(() => {
  get_LeaveAll();
});

//监听滚动条
watch(() => distanceToBottom.value, (newValue, oldValue) => {
  //如果滚动到了底部
  if(newValue<60 &&  !loadingCard.value && !loadingEnd.value){
    pageData.page++;
    get_LeaveAll();
  }
});


// 提交留言事件
const submit = async ({ content, parentId, files, finish, reply, mentionList}) => {
  try {
    let contentImg = '';
    
    // 优先使用已上传的图片
    if (uploadedImages.value.length > 0) {
      contentImg = uploadedImages.value.join(',');
      uploadedImages.value = []; // 清空已上传图片列表
    }
    // 如果undraw-ui组件也提供了文件，则合并使用
    else if (files && files.length > 0) {
      try {
        const uploadPromises = files.map(file => {
          const formData = new FormData();
          formData.append('file', file);
          return uploadFileApi(formData);
        });
        
        const uploadResults = await Promise.all(uploadPromises);
        const uploadedUrls = uploadResults.map(result => result.data.src);
        contentImg = uploadedUrls.join(',');
      } catch (uploadError) {
        console.error('图片上传失败:', uploadError);
        UToast({ message: '图片上传失败，请重试', type: 'error' });
        finish(null);
        return;
      }
    }
    
    const response = await createGuestbookApi({
      content: content,
      parentId: parentId,
      contentImg: contentImg
    });
    
    if (response.data.ec === '0') {
      const newComment = response.data.data;
      // 格式化新留言的数据结构
      const formattedComment = {
        id: newComment.id,
        parentId: newComment.parentId,
        uid: newComment.userId,
        address: newComment.address,
        content: newComment.content,
        likes: newComment.likes,
        createTime: newComment.createTime,
        contentImg: newComment.contentImg,
        user: {
          username: newComment.username,
          avatar: newComment.avatar,
          level: newComment.userPowerId >= 999 ? 6 : 1,
          homeLink: `1`
        },
        reply: []
      }
      
      finish(formattedComment)
      UToast({ message: '留言成功!', type: 'success' })
      
      // 重新加载留言列表
      pageData.page = 1;
      loadingEnd.value = false;
      get_LeaveAll();
    } else {
      UToast({ message: '留言失败: ' + response.data.em, type: 'error' })
      finish(null)
    }
  } catch (error) {
    console.error('提交留言失败:', error);
    UToast({ message: '网络错误，留言失败', type: 'error' })
    finish(null)
  }
}

// 删除评论事件
const remove = (id, finish) => {
  console.log('删除评论: ' + id)
  setTimeout(() => {
    finish()
    alert(`删除成功: ${id}`)
  }, 200)
}

//举报用户事件
const report = (id, finish) => {
  console.log('举报用户: ' + id)
  setTimeout(() => {
    finish()
    alert(`举报成功: ${id}`)
  }, 200)
}

// 点赞按钮事件
const like = (id, finish) => {
  console.log('点赞: ' + id)
  console.log(id)
  setTimeout(() => {
    finish()
  }, 200)
}

// 分页插件
const page = (pageNum, pageSize, arr) => {
  var skipNum = (pageNum - 1) * pageSize
  var newArr =
    skipNum + pageSize >= arr.length ? arr.slice(skipNum, arr.length) : arr.slice(skipNum, skipNum + pageSize)
  return newArr
}

// 图片上传前的验证
const beforeUpload = (data) => {
  const file = data.file;
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (file.size > maxSize) {
    message.error('图片大小不能超过10MB');
    return false;
  }
  
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    message.error('只支持JPEG、JPG、PNG、GIF、WebP格式的图片');
    return false;
  }
  
  return true;
}

// 处理图片上传完成
const handleUploadFinish = async (data) => {
  const file = data.file;
  
  try {
    const formData = new FormData();
    formData.append('file', file.file);
    
    const response = await uploadFileApi(formData);
    
    if (response.data.ec === '0') {
      uploadedImages.value.push(response.data.data.src);
      message.success('图片上传成功');
    } else {
      message.error('图片上传失败: ' + response.data.em);
    }
  } catch (error) {
    console.error('图片上传失败:', error);
    message.error('图片上传失败，请重试');
  }
}

// 预览图片
const previewImage = (url) => {
  previewImageUrl.value = url;
  showImagePreview.value = true;
}

// 创建文件URL
const createObjectURL = (file) => {
  return URL.createObjectURL(file);
}

//回复分页
const replyPage = async (parentId, pageNum, pageSize, finish) => {
  try {
    const response = await getGuestbookApi({
      page: pageNum,
      limit: pageSize
    });
    
    if (response.data.ec === '0') {
      // 过滤出当前留言的回复
      const replies = response.data.data.comments.filter(comment => 
        comment.parentId === parentId
      );
      
      const tmp = {
        total: replies.length,
        list: page(pageNum, pageSize, replies)
      }
      finish(tmp)
    } else {
      finish({ total: 0, list: [] })
    }
  } catch (error) {
    console.error('获取回复失败:', error);
    finish({ total: 0, list: [] })
  }
}

</script>

<style lang="scss" scoped>
.user-card {
  display: flex;
  .user-content {
    position: relative;
    flex: 1;
    margin-left: 16px;

    .user-info {
      .username {
        display: flex;
        align-items: center;
        text-decoration: none;
        .name {
          max-width: 10rem;
          font-weight: 500;
          font-size: 15px;
          color: #252933;
          line-height: 32px;
          margin-right: 4px;
        }
      }
    }
    .social-info {
      margin-bottom: 10px;
      a {
        text-decoration: none;
      }
      a:not(:first-child) {
        margin-left: 18px;
      }
      a span:last-child {
        margin-left: 3px;
        color: #9499a0;
      }
    }

.image-preview {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.comment-image {
  max-width: 200px;
  max-height: 200px;
  border-radius: 6px;
  cursor: pointer;
  transition: transform 0.2s ease;
  
  &:hover {
    transform: scale(1.05);
  }
}

// 上传按钮样式
:deep(.n-upload) {
  margin-right: 8px;
}

:deep(.n-upload-trigger) {
  .n-button {
    height: 32px;
    padding: 0 12px;
    font-size: 12px;
  }
}
  }
}
</style>
