import React, {
  useCallback,
  ChangeEvent,
  useContext,
  useMemo,
  useState,
} from 'react'
import { gql, useApolloClient } from '@apollo/client'
import { useUploaderProps } from './interfaces'
import { uploadToS3 } from '../../helpers/S3Uploader'
import { uploadFileFromComputer } from '../../helpers/uploadFromComputer'
import { LmsFrontRedactorContext } from '../../Context'
import { useMountedRef } from '../useApplyFile'
import { normalizeFileName } from '../../helpers/normalizeFileName'
import { UploaderInputStyled, UploaderStyled } from './styles'
import {
  Mutation,
  MutationS3SignUploadArgs,
} from '../../modules/gql/generated/types'

export const useUploader = ({
  onUpload,
  inputProps,
  disabled,
  title,
  toSiteFiles = false,
  ...other
}: useUploaderProps) => {
  const client = useApolloClient()

  const contextUploadSiteFile = useContext(LmsFrontRedactorContext)?.uploadSiteFile
  const uploadSiteFile = toSiteFiles ? contextUploadSiteFile : undefined

  /**
   * Старый путь: подпись s3SignUpload и PUT в хранилище lms-back
   */
  const uploadToLms = useCallback(
    async (file: File): Promise<string> => {
      const response = await client.mutate<
        Pick<Mutation, 's3SignUpload'>,
        MutationS3SignUploadArgs
      >({
        mutation: gql`
          mutation s3SignUpload($objectName: String!, $contentType: String!) {
            s3SignUpload(objectName: $objectName, contentType: $contentType) {
              uploadUrl
              publicUrl
            }
          }
        `,
        variables: {
          contentType: file.type,
          objectName: normalizeFileName(file.name),
        },
      })

      /**
       * Публичный адрес берём только из ответа подписи: адрес из presigned URL
       * указывает на хост S3 API и анонимно не читается.
       */
      const signed = response.data?.s3SignUpload
      if (!signed?.uploadUrl || !signed.publicUrl) {
        throw new Error('Не получена ссылка для загрузки файла')
      }

      await uploadToS3(file, signed.uploadUrl)

      return signed.publicUrl
    },
    [client]
  )

  const [loading, loadingSetter] = useState(false)
  const mounted = useMountedRef()

  const [input, inputRef] = useState<HTMLInputElement | null>(null)

  const onClick = useCallback(() => {
    if (input) {
      input.click()
    }
  }, [input])

  const onChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (loading) {
        return
      }

      loadingSetter(true)

      const fileInput = event.target
      const file = fileInput.files && fileInput.files[0]

      if (!file) {
        loadingSetter(false)
        return
      }

      uploadFileFromComputer({ file, uploadSiteFile, uploadToLms })
        .then((url) => onUpload(url))
        .catch((error: Error) => {
          console.error(error)
          alert(error.message)
        })
        .finally(() => {
          if (mounted.current) {
            loadingSetter(false)
          }
          /**
           * Тот же файл можно выбрать ещё раз (повтор после ошибки)
           */
          fileInput.value = ''
        })
    },
    [loading, mounted, onUpload, uploadSiteFile, uploadToLms]
  )

  const uploader = useMemo(() => {
    return (
      <>
        <UploaderInputStyled
          ref={inputRef}
          type="file"
          onChange={onChange}
          // hidden
          {...inputProps}
        />
        <UploaderStyled
          callback={onClick}
          disabled={loading ? true : disabled}
          // style={{
          //   width: '120px',
          //   cursor: loading ? 'not-allowed' : 'pointer',
          //   margin: '0',
          // }}
          {...other}
        >
          <div className="upload-wrapper">
            {loading ? (
              <span style={{ textTransform: 'none' }}>Загрузка</span>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ margin: '0' }}
              >
                <path
                  d="M8.66634 6.66667H11.9997L7.99967 10.6667L3.99967 6.66667H7.33301V2H8.66634V6.66667ZM2.66634 12.6667H13.333V8H14.6663V13.3333C14.6663 13.5101 14.5961 13.6797 14.4711 13.8047C14.3461 13.9298 14.1765 14 13.9997 14H1.99967C1.82286 14 1.65329 13.9298 1.52827 13.8047C1.40325 13.6797 1.33301 13.5101 1.33301 13.3333V8H2.66634V12.6667Z"
                  fill="#475569"
                />
              </svg>
            )}
            {title && !loading ? <p>{title}</p> : null}
          </div>
        </UploaderStyled>
        {/* {loading ? ' Loading...' : null} */}
      </>
    )
  }, [inputProps, onChange, onClick, loading, disabled, other, title])

  return useMemo(() => {
    return {
      uploader,
    }
  }, [uploader])
}
